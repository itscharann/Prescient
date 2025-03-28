import OpenAI from "openai";
import { HealthAnalysis, HealthMarker, CommunityChannel } from '@shared/schema';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

async function processOpenAIResponse(analysisText: string): Promise<AnalysisResponse> {
  try {
    const parsedData = JSON.parse(analysisText);
    return parsedData as AnalysisResponse;
  } catch (error) {
    console.error("Failed to parse OpenAI response:", error);
    console.error("Raw response:", analysisText);
    throw new Error("Failed to parse AI response");
  }
}

export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    console.log("Starting health data analysis...");

    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    if (!healthData?.trim()) {
      throw new Error("No health data provided");
    }

    const prompt = `
Analyze the following health data and provide detailed insights. 
For each marker:
- Critical: Values far outside normal range requiring immediate attention
- Abnormal: Values outside normal range but not immediately life-threatening
- Normal: Values within expected ranges

The health data is:
${healthData}
`;

    console.log("Sending request to OpenAI...");
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are a medical analysis AI that returns detailed health analysis in JSON format." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const analysisText = response.choices[0].message.content;
    if (!analysisText) {
      throw new Error("Empty response from OpenAI");
    }

    console.log("Processing OpenAI response...");
    return await processOpenAIResponse(analysisText);

  } catch (error) {
    console.error("Health analysis failed:", error);
    throw error;
  }
}