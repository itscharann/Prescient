import OpenAI from "openai";
import { HealthAnalysis, HealthMarker, CommunityChannel } from '@shared/schema';

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

/**
 * Processes and formats the OpenAI response into our expected data structure
 */
function processOpenAIResponse(analysisText: string): AnalysisResponse {
  try {
    const parsedData = JSON.parse(analysisText);
    
    // Check if the response indicates this isn't valid health data
    if (parsedData.error) {
      console.error("OpenAI detected non-health data:", parsedData.error);
      throw new Error("Invalid health data detected by AI analysis");
    }
    
    return parsedData as AnalysisResponse;
  } catch (error) {
    console.error("Failed to parse OpenAI response:", error);
    console.error("Raw response:", analysisText);
    throw new Error("Failed to process health data analysis");
  }
}

/**
 * Interface for the document metadata
 */
interface DocumentMetadata {
  title?: string;
  author?: string;
  pageCount?: number;
  isImage?: boolean;
  imageData?: string;
  language?: string;
  direction?: 'ltr' | 'rtl' | 'auto';
  imageType?: string;
  [key: string]: any;
}

/**
 * Analyze health data using OpenAI's GPT-4o
 */
export async function analyzeHealthData(healthData: string, metadata?: DocumentMetadata): Promise<AnalysisResponse> {
  console.log("Analyzing health data with OpenAI");
  
  if (!process.env.OPENAI_API_KEY) {
    console.error("OpenAI API key not found");
    throw new Error("API key not configured - Please provide a valid OPENAI_API_KEY");
  }

  // Extract metadata if it's in JSON format at the beginning of the text
  let parsedMetadata: DocumentMetadata = {};
  if (metadata) {
    parsedMetadata = metadata;
    console.log(`Processing with metadata - Language: ${metadata.language || 'undetected'}, Direction: ${metadata.direction || 'ltr'}`);
  } else if (healthData.startsWith('{') && healthData.includes('"metadata":')) {
    try {
      // Using a simpler, ES2015-compatible approach for regex
      const startIndex = healthData.indexOf('"metadata":') + '"metadata":'.length;
      const bracketCount = { open: 0, close: 0 };
      let endIndex = startIndex;
      
      // Find the matching closing brace for the metadata object
      for (let i = startIndex; i < healthData.length; i++) {
        if (healthData[i] === '{') bracketCount.open++;
        if (healthData[i] === '}') bracketCount.close++;
        endIndex = i;
        if (bracketCount.open > 0 && bracketCount.open === bracketCount.close) break;
      }
      
      // Extract and parse metadata
      const metadataStr = healthData.substring(startIndex, endIndex + 1);
      if (metadataStr) {
        parsedMetadata = JSON.parse(metadataStr);
      }
    } catch (e) {
      console.log("Failed to parse metadata from health data text");
    }
  }

  // Check if we're dealing with an image-based health record
  const isImage = parsedMetadata.isImage === true && parsedMetadata.imageData;
  
  // Add language-specific instructions based on detected metadata
  let languageInstructions = '';
  if (parsedMetadata.language && parsedMetadata.language !== 'english' && parsedMetadata.language !== 'unknown') {
    // Basic instructions for all non-English languages
    languageInstructions = `
IMPORTANT: The document appears to be in ${parsedMetadata.language} language. 
- Please carefully analyze the content despite the language difference
- Focus on identifying numerical values and standard medical test names which may be similar across languages
- Look for patterns in the document typical of medical reports regardless of language
- Pay attention to the document structure, tables, and formatted data
- Your analysis should be in English, even though the source document is in another language
- Include the original marker names as they appear in the document, then provide translations if possible
`;

    // Add specific instructions based on language characteristics
    if (['chinese', 'japanese', 'korean'].includes(parsedMetadata.language)) {
      // East Asian languages with no spaces between words
      languageInstructions += `
- ${parsedMetadata.language.charAt(0).toUpperCase() + parsedMetadata.language.slice(1)} text has no spaces between words, so pay special attention to marker boundaries
- Look for numerals (which are usually in western format) and their adjacent characters to identify test values
- Common standard test abbreviations like HDL, LDL, HbA1c may be universal regardless of language
- Medical terms might be expressed in kanji/hanzi/hanja with different appearance but similar meaning
`;
    } else if (['arabic', 'hebrew'].includes(parsedMetadata.language)) {
      // Right-to-left languages
      languageInstructions += `
- ${parsedMetadata.language.charAt(0).toUpperCase() + parsedMetadata.language.slice(1)} text reads right-to-left, but numbers still read left-to-right
- Laboratory report formats may be similar to western styles with tables and columns
- Test names will be in ${parsedMetadata.language}, but units and reference ranges may use international symbols
`;
    } else if (['hindi', 'thai', 'bengali'].includes(parsedMetadata.language)) {
      // Indic and other complex script languages
      languageInstructions += `
- ${parsedMetadata.language.charAt(0).toUpperCase() + parsedMetadata.language.slice(1)} uses a complex script system that might make certain characters difficult to distinguish
- Medical terminology might combine local language terms with English loanwords
- Pay attention to numerical markers which often use western digits even in ${parsedMetadata.language} text
`;
    } else if (['russian', 'greek', 'ukrainian'].includes(parsedMetadata.language)) {
      // Cyrillic and Greek script languages
      languageInstructions += `
- The document uses ${parsedMetadata.language === 'russian' ? 'Cyrillic' : parsedMetadata.language.charAt(0).toUpperCase() + parsedMetadata.language.slice(1)} characters, but medical terminology may have Latin-based cognates
- International units and measurement standards are likely to be similar to western ones
- Numbers and units are usually formatted similarly to western standards
`;
    }
  }

  // Adjust for text direction if RTL
  if (parsedMetadata.direction === 'rtl') {
    languageInstructions += `
Note: This document uses right-to-left text. Be aware that numbers may still read left-to-right even in RTL text.
`;
  }

  const promptText = `
Your task is to analyze health data with extreme precision and medical accuracy. You are analyzing real patient health data, so your responses must contain ONLY factual, evidence-based insights derived directly from the document. No synthetic or simulated results.

${languageInstructions}

FIRST: Verify this is genuine health data by checking for lab results, diagnostic data, or vital measurements. If it's not valid health data, respond with: {"error": "This does not appear to be valid health data."}

If it IS valid health data:

1. Extract every test marker/parameter mentioned in the data with its exact value and unit
2. For each marker, determine its status by comparing against standard medical reference ranges:
   - Critical (red): Values that pose immediate health risks (>50% deviation from normal range)
   - Abnormal (yellow): Values outside normal range (25-50% deviation)
   - Normal (green): Values within accepted reference ranges

3. For each marker provide:
   - Precise name as it appears in the document
   - Exact value with original units
   - Accurate percentageFromRange calculation based on clinical reference ranges 
   - Evidence-based description of what this marker indicates
   - For abnormal values, provide specific, clinically-validated recommendations
   
4. DO NOT add any markers that don't appear in the original data
5. DO NOT invent values or modify the actual measurements
6. If a marker is mentioned but its value is unclear, exclude it rather than guessing

7. Suggest relevant health communities based ONLY on the actual abnormal markers found

FORMAT YOUR RESPONSE AS A VALID JSON OBJECT with this exact structure:
{
  "analysis": {
    "summary": {
      "critical": <number of critical markers>,
      "abnormal": <number of abnormal markers>,
      "normal": <number of normal markers>
    },
    "criticalMarkers": [
      {
        "name": "<exact marker name from document>",
        "value": "<exact value>",
        "unit": "<unit>",
        "percentageFromRange": <calculated percentage deviation>,
        "description": "<evidence-based description of what this marker indicates>",
        "recommendations": ["<specific medical recommendation 1>", "<recommendation 2>"],
        "status": "critical"
      }
    ],
    "abnormalMarkers": [
      {
        "name": "<exact marker name from document>",
        "value": "<exact value>",
        "unit": "<unit>",
        "percentageFromRange": <calculated percentage deviation>,
        "description": "<evidence-based description of what this marker indicates>",
        "recommendations": ["<specific medical recommendation 1>", "<recommendation 2>"],
        "status": "abnormal"
      }
    ],
    "normalMarkers": [
      {
        "name": "<exact marker name from document>",
        "value": "<exact value>",
        "unit": "<unit>",
        "description": "<factual description>",
        "recommendations": [],
        "status": "normal"
      }
    ]
  },
  "communities": [
    {
      "name": "<community name directly related to actual abnormal markers>",
      "icon": "<icon name from allowed list>",
      "memberCount": <realistic member count>,
      "basedOn": "<specific marker or condition from the data>",
      "status": "<critical or abnormal matching marker status>"
    }
  ]
}

Icons must be one of these exact values: heart, brain, activity, users

${isImage 
  ? "This is an IMAGE of health data. Please carefully examine the image and extract all visible lab results, measurements, and medical information. Look for tables, values, reference ranges, and any other health-related data in the image." 
  : "The health data to analyze is:"}
`;

  // Handle regular text data or image data differently
  let messages;
  
  if (isImage && parsedMetadata.imageData) {
    // For image files, we'll use multimodal capabilities of GPT-4o
    const imageBase64 = parsedMetadata.imageData;
    
    // Create a system prompt that includes multilingual capabilities for image analysis if needed
    const systemPrompt = `You are a highly specialized medical analysis AI with expertise in laboratory results interpretation. You can analyze health data from both text and images. You ONLY analyze actual health data provided by the user, never fabricating or simulating results. Your analysis must be strictly evidence-based, using exact values from the uploaded document and comparing them to established medical reference ranges. NEVER include markers that aren't explicitly mentioned in the document. Your responses are formatted as structured JSON objects that precisely categorize health markers by severity with detailed, clinically accurate descriptions and recommendations. You prioritize medical accuracy and data integrity above all else.
${parsedMetadata.language && parsedMetadata.language !== 'english' && parsedMetadata.language !== 'unknown' ? 
`You are a medical language expert in ${parsedMetadata.language} and can recognize and interpret medical information in images containing text in this language. You understand how laboratory formats, biomarker abbreviations, units, and reference ranges are typically presented in ${parsedMetadata.language} medical documents.

For East Asian languages (Chinese, Japanese, Korean), you can identify the boundaries between medical terms even without spaces. For languages using non-Latin scripts (Arabic, Cyrillic, Hindi, Thai), you can correctly identify medical terms and technical vocabulary.

While you will process the text in the image in its original language (${parsedMetadata.language}), your response should be in English, with original terms preserved where helpful for accuracy.` : ''}`;

    messages = [
      { 
        role: "system", 
        content: systemPrompt
      },
      {
        role: "user",
        content: [
          { type: "text", text: promptText + "\n\nThis is an IMAGE of health data. Please carefully examine all visible tables, values, reference ranges, and any health-related information shown in the image:" },
          { 
            type: "image_url", 
            image_url: {
              url: `data:image/${parsedMetadata.imageType || 'png'};base64,${imageBase64}`
            }
          }
        ]
      }
    ];
  } else {
    // For text data, use regular text processing
    let finalPrompt = promptText;
    
    // Add the health data content
    finalPrompt += "\n\n" + healthData;
    
    // Create a system prompt that includes multilingual capabilities if needed
    const systemPrompt = `You are a highly specialized medical analysis AI with expertise in laboratory results interpretation. You ONLY analyze actual health data provided by the user, never fabricating or simulating results. Your analysis must be strictly evidence-based, using exact values from the uploaded document and comparing them to established medical reference ranges. NEVER include markers that aren't explicitly mentioned in the document. Your responses are formatted as structured JSON objects that precisely categorize health markers by severity with detailed, clinically accurate descriptions and recommendations. You prioritize medical accuracy and data integrity above all else.
${parsedMetadata.language && parsedMetadata.language !== 'english' && parsedMetadata.language !== 'unknown' ? 
`You are a medical language expert in ${parsedMetadata.language} and fluently understand health data, laboratory results, and medical terminology in this language. You are familiar with how biomarker terminology, laboratory formats, units, and reference ranges are typically presented in ${parsedMetadata.language} medical documents.

For languages with special characteristics:
- East Asian languages (Chinese, Japanese, Korean): You can identify word boundaries and technical terms without relying on spaces
- Right-to-left languages (Arabic, Hebrew): You understand the mixed directionality of text and numbers in medical contexts
- Languages with complex scripts (Hindi, Thai, Bengali): You can correctly parse specialized medical terminology and distinguish between similar characters
- Non-Latin scripts (Cyrillic, Greek): You know how international medical terms are transliterated or adapted

While you will process the document in its original language (${parsedMetadata.language}), your analysis response should be in English, with original marker names preserved where helpful for accuracy.` : ''}`;

    messages = [
      { 
        role: "system", 
        content: systemPrompt
      },
      {
        role: "user", 
        content: finalPrompt
      }
    ];
  }

  // Cast messages to any to avoid TypeScript errors with the OpenAI SDK
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: messages as any,
    response_format: { type: "json_object" },
    temperature: 0.2, // Lower temperature for more consistent, factual responses
  });

  const analysisText = response.choices[0].message.content || "";
  
  if (!analysisText) {
    console.error("Empty response from OpenAI");
    throw new Error("Failed to get AI analysis results");
  }
  
  console.log("Successfully received OpenAI response");
  return processOpenAIResponse(analysisText);
}

// No fallback responses - we want to use only real AI analysis