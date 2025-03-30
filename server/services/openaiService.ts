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
  
  const promptText = `
Your task is to analyze health data with extreme precision and medical accuracy. You are analyzing real patient health data, so your responses must contain ONLY factual, evidence-based insights derived directly from the document. No synthetic or simulated results.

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
    
    messages = [
      { 
        role: "system", 
        content: "You are a highly specialized medical analysis AI with expertise in laboratory results interpretation. You can analyze health data from both text and images. You ONLY analyze actual health data provided by the user, never fabricating or simulating results. Your analysis must be strictly evidence-based, using exact values from the uploaded document and comparing them to established medical reference ranges. NEVER include markers that aren't explicitly mentioned in the document. Your responses are formatted as structured JSON objects that precisely categorize health markers by severity with detailed, clinically accurate descriptions and recommendations. You prioritize medical accuracy and data integrity above all else."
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
    
    messages = [
      { 
        role: "system", 
        content: "You are a highly specialized medical analysis AI with expertise in laboratory results interpretation. You ONLY analyze actual health data provided by the user, never fabricating or simulating results. Your analysis must be strictly evidence-based, using exact values from the uploaded document and comparing them to established medical reference ranges. NEVER include markers that aren't explicitly mentioned in the document. Your responses are formatted as structured JSON objects that precisely categorize health markers by severity with detailed, clinically accurate descriptions and recommendations. You prioritize medical accuracy and data integrity above all else."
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