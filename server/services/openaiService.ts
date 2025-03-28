import OpenAI from "openai";
import { Configuration, OpenAIApi } from "openai";
import { HealthAnalysis, CommunityChannel } from "@shared/schema";
import { log } from "../vite";

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY
});

const openai = new OpenAIApi(configuration);

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    const completion = await openai.createChatCompletion({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a medical data analyst AI. Analyze health records and provide structured output with critical and abnormal markers. Format as JSON matching this type:
          {
            analysis: {
              summary: { critical: number, abnormal: number, normal: number },
              criticalMarkers: Array<{
                name: string,
                value: string,
                unit: string,
                percentageFromRange: number,
                description: string,
                recommendations: string[],
                status: "critical"
              }>,
              abnormalMarkers: Array<Similar to critical but status is "abnormal">
            },
            communities: Array<{
              name: string,
              icon: string,
              memberCount: number,
              basedOn: string,
              status: "critical" | "abnormal"
            }>
          }`
        },
        {
          role: "user",
          content: `Analyze this health data: ${healthData}`
        }
      ]
    });

    if (!completion.data.choices[0].message?.content) {
      throw new Error("No analysis received from OpenAI");
    }

    const analysis = JSON.parse(completion.data.choices[0].message.content);
    log("Successfully received OpenAI response");

    return analysis;
  } catch (error: any) {
    log(`OpenAI analysis failed: ${error.message}`);
    throw error;
  }
}