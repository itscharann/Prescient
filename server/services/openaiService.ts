
import OpenAI from "openai";
import { HealthAnalysis, CommunityChannel } from "@shared/schema";
import { log } from "../vite";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    const completion = await openai.chat.completions.create({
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

    if (!completion.choices[0].message?.content) {
      throw new Error("No analysis received from OpenAI");
    }

    const analysis = JSON.parse(completion.choices[0].message.content);
    log("Successfully received OpenAI response");

    return analysis;
  } catch (error: any) {
    log(`OpenAI analysis failed: ${error.message}`);
    throw error;
  }
}
