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
 * Analyze health data using OpenAI's GPT-4o
 */
export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  console.log("Analyzing health data with OpenAI");
  
  if (!process.env.OPENAI_API_KEY) {
    console.error("OpenAI API key not found");
    throw new Error("API key not configured - Please provide a valid OPENAI_API_KEY");
  }

  const prompt = `
Analyze the provided health data with absolute precision, identifying all key abnormalities and highlighting critical areas that require immediate attention. Deliver only factual, data-backed insights—no speculation or assumptions. If data is insufficient or inconclusive, omit that point entirely.

First, verify if this is valid health data by looking for medical test results, vital signs, lab values, or clinical assessments. If it's not health data, respond with: {"error": "This does not appear to be valid health data."}.

If it IS valid health data, prioritize clarity and accuracy, ensuring each finding is presented in a structured, objective-driven manner. Categorize abnormalities by severity:
- Critical markers (red): Values significantly outside normal range requiring immediate medical attention
- Abnormal markers (yellow): Values outside normal range but not immediately life-threatening
- Normal markers (green): Values within expected reference ranges

Focus on patterns, trends, and correlations that provide meaningful context without over-extrapolation. Ensure statistical and clinical relevance, filtering out noise or anomalies that lack significance.

For each abnormal marker, provide straightforward, evidence-based preventative care recommendations that are:
- Actionable – Clear next steps based on proven medical guidelines
- Targeted – Directly addressing the specific abnormality without unnecessary generalizations
- Concise & Practical – Realistic and effective interventions prioritized

FORMAT YOUR RESPONSE AS A VALID JSON OBJECT with the following structure:
{
  "analysis": {
    "summary": {
      "critical": <number of critical markers>,
      "abnormal": <number of abnormal markers>,
      "normal": <number of normal markers>
    },
    "criticalMarkers": [
      {
        "name": "<marker name>",
        "value": "<value>",
        "unit": "<unit>",
        "percentageFromRange": <percentage from normal range>,
        "description": "<detailed, precise description of the issue and its health implications>",
        "recommendations": ["<specific, evidence-based recommendation 1>", "<recommendation 2>", ...],
        "status": "critical"
      }
    ],
    "abnormalMarkers": [
      {
        "name": "<marker name>",
        "value": "<value>",
        "unit": "<unit>",
        "percentageFromRange": <percentage from normal range>,
        "description": "<detailed, precise description of the issue and its health implications>",
        "recommendations": ["<specific, evidence-based recommendation 1>", "<recommendation 2>", ...],
        "status": "abnormal"
      }
    ],
    "normalMarkers": [
      {
        "name": "<marker name>",
        "value": "<value>",
        "unit": "<unit>",
        "description": "<factual description without speculation>",
        "recommendations": [],
        "status": "normal"
      }
    ]
  },
  "communities": [
    {
      "name": "<community name relevant to specific health condition>",
      "icon": "<icon name>",
      "memberCount": <member count>,
      "basedOn": "<directly related health marker or condition>",
      "status": "<critical or abnormal>"
    }
  ]
}

Icons should be one of: heart, brain, activity, users

The health data is:
${healthData}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: "You are a medical analysis AI that returns detailed health analysis in JSON format." },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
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