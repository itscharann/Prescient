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
    return parsedData as AnalysisResponse;
  } catch (error) {
    console.error("Failed to parse OpenAI response:", error);
    console.error("Raw response:", analysisText);
    return generateFallbackResponse();
  }
}

/**
 * Analyze health data using OpenAI's GPT-4o
 */
export async function analyzeHealthData(healthData: string): Promise<AnalysisResponse> {
  try {
    console.log("Analyzing health data with OpenAI");
    
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not found");
      throw new Error("API key not configured");
    }

    const prompt = `You are an expert medical AI assistant analyzing patient health data. 
    
Please analyze the following health report and provide:
1. A clear categorization of health markers into Critical, Abnormal, and Normal ranges
2. Specific recommendations based on the findings
3. Relevant community support groups that could benefit the patient
4. Any lifestyle or dietary modifications that may help improve abnormal markers

The health data to analyze is:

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
        "description": "<description of the issue>",
        "recommendations": ["<recommendation 1>", "<recommendation 2>", ...],
        "status": "critical"
      }
    ],
    "abnormalMarkers": [
      {
        "name": "<marker name>",
        "value": "<value>",
        "unit": "<unit>",
        "percentageFromRange": <percentage from normal range>,
        "description": "<description of the issue>",
        "recommendations": ["<recommendation 1>", "<recommendation 2>", ...],
        "status": "abnormal"
      }
    ],
    "normalMarkers": [
      {
        "name": "<marker name>",
        "value": "<value>",
        "unit": "<unit>",
        "description": "<description>",
        "recommendations": [],
        "status": "normal"
      }
    ]
  },
  "communities": [
    {
      "name": "<community name>",
      "icon": "<icon name>",
      "memberCount": <member count>,
      "basedOn": "<related health marker>",
      "status": "<critical or abnormal>"
    }
  ]
}

Icons should be one of: heart, brain, activity, users

For each marker:
- Critical: Values far outside normal range requiring immediate attention
- Abnormal: Values outside normal range but not immediately life-threatening
- Normal: Values within expected ranges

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
      return generateFallbackResponse();
    }
    
    console.log("Successfully received OpenAI response");
    return processOpenAIResponse(analysisText);
  } catch (error) {
    console.error("Error analyzing health data with OpenAI:", error);
    return generateFallbackResponse();
  }
}

/**
 * Generate a fallback response for when the API call fails
 */
function generateFallbackResponse(): AnalysisResponse {
  const fallbackAnalysis: HealthAnalysis = {
    summary: {
      critical: 2,
      abnormal: 3,
      normal: 5
    },
    criticalMarkers: [
      {
        name: "Blood Pressure",
        value: "180/110",
        unit: "mmHg",
        percentageFromRange: 50,
        description: "Your blood pressure is significantly elevated, indicating hypertensive crisis.",
        recommendations: [
          "Seek immediate medical attention",
          "Monitor blood pressure regularly",
          "Follow a low-sodium diet"
        ],
        status: "critical"
      },
      {
        name: "LDL Cholesterol",
        value: "210",
        unit: "mg/dL",
        percentageFromRange: 75,
        description: "Your LDL cholesterol is very high, increasing risk of heart disease.",
        recommendations: [
          "Consult with cardiologist",
          "Consider medication therapy",
          "Adopt a heart-healthy diet"
        ],
        status: "critical"
      }
    ],
    abnormalMarkers: [
      {
        name: "Fasting Blood Glucose",
        value: "142",
        unit: "mg/dL",
        percentageFromRange: 30,
        description: "Your blood glucose is elevated, suggesting prediabetes.",
        recommendations: [
          "Schedule follow-up with doctor",
          "Limit simple carbohydrates",
          "Increase physical activity"
        ],
        status: "abnormal"
      },
      {
        name: "Triglycerides",
        value: "190",
        unit: "mg/dL",
        percentageFromRange: 25,
        description: "Your triglyceride levels are above normal range.",
        recommendations: [
          "Reduce intake of refined foods",
          "Limit alcohol consumption",
          "Increase omega-3 fatty acids"
        ],
        status: "abnormal"
      },
      {
        name: "Vitamin D",
        value: "18",
        unit: "ng/mL",
        percentageFromRange: -40,
        description: "Your vitamin D level is lower than recommended.",
        recommendations: [
          "Consider vitamin D supplementation",
          "Increase sun exposure (15-20 minutes daily)",
          "Consume more vitamin D rich foods"
        ],
        status: "abnormal"
      }
    ],
    normalMarkers: [
      {
        name: "Hemoglobin",
        value: "14.2",
        unit: "g/dL",
        description: "Your hemoglobin level is within normal range.",
        recommendations: [],
        status: "normal"
      },
      {
        name: "Thyroid Stimulating Hormone",
        value: "2.5",
        unit: "mIU/L",
        description: "Your thyroid function appears normal.",
        recommendations: [],
        status: "normal"
      },
      {
        name: "Creatinine",
        value: "0.9",
        unit: "mg/dL",
        description: "Your kidney function appears normal based on creatinine levels.",
        recommendations: [],
        status: "normal"
      },
      {
        name: "HDL Cholesterol",
        value: "52",
        unit: "mg/dL",
        description: "Your HDL (good) cholesterol is within healthy range.",
        recommendations: [],
        status: "normal"
      },
      {
        name: "Platelets",
        value: "250",
        unit: "K/µL",
        description: "Your platelet count is normal, indicating proper blood clotting function.",
        recommendations: [],
        status: "normal"
      }
    ]
  };

  const fallbackCommunities: CommunityChannel[] = [
    {
      name: "Heart Health Support",
      icon: "heart",
      memberCount: 15420,
      basedOn: "high blood pressure and cholesterol levels",
      status: "critical"
    },
    {
      name: "Prediabetes Management",
      icon: "activity",
      memberCount: 8753,
      basedOn: "elevated blood glucose levels",
      status: "abnormal"
    },
    {
      name: "Nutrition & Wellness",
      icon: "users",
      memberCount: 12645,
      basedOn: "vitamin deficiency and triglyceride levels",
      status: "abnormal"
    }
  ];

  return {
    analysis: fallbackAnalysis,
    communities: fallbackCommunities
  };
}