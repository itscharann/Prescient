
import OpenAI from 'openai';
import { AnalysisResponse } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    console.log("Analyzing health data with OpenAI");

    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not found");
      throw new Error("API key not configured");
    }

    const prompt = `
      Analyze the following health data and provide insights. 
      Return the analysis in this exact JSON format:
      {
        "analysis": {
          "summary": {
            "critical": number,
            "abnormal": number,
            "normal": number
          },
          "criticalMarkers": [{
            "name": string,
            "value": string,
            "unit": string,
            "percentageFromRange": number,
            "description": string,
            "recommendations": string[],
            "status": "critical"
          }],
          "abnormalMarkers": [same structure as critical],
          "normalMarkers": [same structure as critical]
        },
        "communities": [{
          "name": string,
          "icon": string,
          "memberCount": number,
          "basedOn": string,
          "status": "critical" | "abnormal"
        }]
      }

      Health Data:
      ${healthData}
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are a medical analysis AI that returns detailed health analysis in JSON format." },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const analysisText = response.choices[0].message.content || "";

    if (!analysisText) {
      console.error("Empty response from OpenAI");
      throw new Error("Empty response from OpenAI");
    }

    console.log("Successfully received OpenAI response");
    return processOpenAIResponse(analysisText);
  } catch (error) {
    console.error("Error analyzing health data with OpenAI:", error);
    throw new Error("Failed to analyze health data. Please ensure OpenAI API key is configured correctly.");
  }
}

function processOpenAIResponse(analysisText: string): AnalysisResponse {
  try {
    return JSON.parse(analysisText);
  } catch (error) {
    console.error("Failed to parse OpenAI response:", error);
    console.error("Raw response:", analysisText);
    throw new Error("Failed to parse analysis results");
  }
}
