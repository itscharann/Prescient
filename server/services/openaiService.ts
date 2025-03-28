import OpenAI from "openai";
import { HealthAnalysis, CommunityChannel } from "@shared/schema";
import { log } from "../vite";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "sk-dummy-key-for-demonstration"
});

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

/**
 * Analyze health data using OpenAI
 */
export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    const prompt = `
Analyze the provided health data with absolute precision, identifying all key abnormalities and highlighting critical areas that require immediate attention. Deliver only factual, data-backed insights—no speculation or assumptions. If data is insufficient or inconclusive, omit that point entirely. Prioritize clarity and accuracy, ensuring each finding is presented in a structured, objective-driven manner. Categorize abnormalities by severity, distinguishing critical markers from moderate concerns.

For critical issues (red), include markers substantially outside reference ranges that pose immediate health risks.
For abnormal markers (yellow), include values outside normal ranges but not immediately life-threatening.

Upon analysing data, please implement colour coding for the results: red for critical issues and yellow for abnormal markers. Please elaborate on the health analysis for Markers Requiring Attention based on severity and cover all areas of the report that is critical and abnormal levels.

Recommendations should be:
- Actionable – Clearly outline next steps based on proven medical guidelines.
- Targeted – Recommendations should directly address the abnormal markers without unnecessary generalizations.
- Concise & Practical – Prioritize interventions that are realistic and effective.

For each marker, provide the following in JSON format:
- name: The name of the health marker
- value: The value with unit if applicable
- percentageFromRange: Percentage above or below normal range
- description: Clear explanation of what this marker means and why it's important
- recommendations: Array of actionable recommendations
- status: Either "critical", "abnormal", or "normal"

Format your response as a JSON object with this structure:
{
  "summary": {
    "critical": number of critical markers,
    "abnormal": number of abnormal markers,
    "normal": number of normal markers
  },
  "criticalMarkers": [ array of critical marker objects ],
  "abnormalMarkers": [ array of abnormal marker objects ],
  "normalMarkers": [ array of normal marker objects ]
}

The health data to analyze:
${healthData}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a highly precise medical data analyzer. You extract key health markers from lab reports and provide evidence-based insights. Always respond in well-formatted JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const analysisText = response.choices[0].message.content || "{}";
    const analysis = JSON.parse(analysisText) as HealthAnalysis;

    // Generate community channels based on identified markers
    const communities: CommunityChannel[] = [];
    
    // Generate channels for critical markers
    analysis.criticalMarkers.forEach(marker => {
      let icon = 'heart';
      if (marker.name.toLowerCase().includes('cholesterol')) icon = 'heart';
      else if (marker.name.toLowerCase().includes('glucose') || marker.name.toLowerCase().includes('a1c')) icon = 'droplet';
      
      communities.push({
        name: `r/${marker.name.replace(/\s+/g, '')}`,
        icon,
        memberCount: Math.floor(Math.random() * 30000) + 5000,
        basedOn: marker.name,
        status: 'critical'
      });
    });
    
    // Generate channels for abnormal markers
    analysis.abnormalMarkers.forEach(marker => {
      let icon = 'sun';
      if (marker.name.toLowerCase().includes('vitamin')) icon = 'sun';
      
      communities.push({
        name: `r/${marker.name.replace(/\s+/g, '')}`,
        icon,
        memberCount: Math.floor(Math.random() * 20000) + 2000,
        basedOn: marker.name,
        status: 'abnormal'
      });
    });

    return {
      analysis,
      communities
    };
  } catch (error) {
    log(`Error in OpenAI analysis: ${error.message}`, 'openai-service');
    throw new Error(`Failed to analyze health data: ${error.message}`);
  }
}
