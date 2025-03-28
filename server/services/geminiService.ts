import { GoogleGenerativeAI } from "@google/generative-ai";
import { HealthAnalysis, CommunityChannel } from "@shared/schema";
import { log } from "../vite";

// Initialize Google Generative AI with Gemini Pro model
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
// Using the latest model name format for Google Gemini API
const geminiProModel = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });

export interface AnalysisResponse {
  analysis: HealthAnalysis;
  communities: CommunityChannel[];
}

/**
 * Processes and formats the Gemini response into our expected data structure
 */
function processGeminiResponse(analysisText: string): AnalysisResponse {
  // Parse the response - need to handle possible formatting issues
  let analysisJson = analysisText;
  
  // In case Gemini doesn't return pure JSON, try to extract JSON portion
  if (!analysisText.trim().startsWith('{')) {
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      analysisJson = jsonMatch[0];
    }
  }
  
  log(`Processing Gemini response, JSON length: ${analysisJson.length}`, 'gemini-service');
  
  // Parse JSON
  const analysis = JSON.parse(analysisJson) as HealthAnalysis;
  
  // Generate community channels based on identified markers
  const communities: CommunityChannel[] = [];
  
  // Generate channels for critical markers
  if (analysis.criticalMarkers && Array.isArray(analysis.criticalMarkers)) {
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
  }
  
  // Generate channels for abnormal markers
  if (analysis.abnormalMarkers && Array.isArray(analysis.abnormalMarkers)) {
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
  }

  return {
    analysis,
    communities
  };
}

/**
 * Analyze health data using Google's Gemini Pro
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

    // Set up system prompt + user content for Gemini
    const fullPrompt = `
    You are a highly precise medical data analyzer. You extract key health markers from lab reports and provide evidence-based insights. Always respond in well-formatted JSON.

    ${prompt}
    `;

    // Generate content with Gemini Pro
    try {
      const result = await geminiProModel.generateContent(fullPrompt);
      const response = await result.response;
      const analysisText = response.text() || "{}";
      log(`Raw response from Gemini: ${analysisText.substring(0, 100)}...`, 'gemini-service');
      return processGeminiResponse(analysisText);
    } catch (apiError: any) {
      log(`API call error: ${apiError.message}`, 'gemini-service');
      
      // Create a fallback analysis for debugging
      const fallbackAnalysis: HealthAnalysis = {
        summary: { critical: 0, abnormal: 0, normal: 1 },
        criticalMarkers: [],
        abnormalMarkers: [],
        normalMarkers: [{
          name: "API Connection",
          value: "Failed",
          description: "There was an issue connecting to the AI service. Please try again later.",
          recommendations: ["Check your connection", "Try again in a few minutes"],
          status: "normal"
        }]
      };
      
      // Generate an error-specific community channel
      const errorCommunities: CommunityChannel[] = [{
        name: "r/TechSupport",
        icon: "heart",
        memberCount: 15000,
        basedOn: "API Connection Issues",
        status: "abnormal"
      }];
      
      return {
        analysis: fallbackAnalysis,
        communities: errorCommunities
      };
    }
  } catch (error: any) {
    log(`Error in Gemini analysis: ${error.message}`, 'gemini-service');
    throw new Error(`Failed to analyze health data: ${error.message}`);
  }
}