import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';

interface Part {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export interface AnalysisField {
  label: string;
  value: string;
}

export interface AnalysisResult {
  documentType: string;
  summary: string;
  fields: AnalysisField[];
}


export const analyzeDocument = async (imagePart: Part): Promise<AnalysisResult> => {
  const prompt = `Analyze this document/image and extract only the most important fields. Identify the document type and provide a brief one-sentence summary. Structure the output as a JSON object with 'documentType', 'summary', and an array of 'fields' containing 'label' and 'value' for each extracted piece of information.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: {
              type: Type.STRING,
              description: "The type of document (e.g., Receipt, Invoice, Business Card)."
            },
            summary: {
              type: Type.STRING,
              description: "A brief, one-sentence summary of the document."
            },
            fields: {
              type: Type.ARRAY,
              description: "A list of key-value pairs of extracted information.",
              items: {
                type: Type.OBJECT,
                properties: {
                  label: {
                    type: Type.STRING,
                    description: "The name of the extracted field (e.g., 'Total Amount', 'Name')."
                  },
                  value: {
                    type: Type.STRING,
                    description: "The value of the extracted field."
                  }
                },
                required: ['label', 'value']
              }
            }
          },
          required: ['documentType', 'summary', 'fields']
        }
      }
    });

    return JSON.parse(response.text) as AnalysisResult;
  } catch (error) {
    console.error("Error calling Gemini API or parsing JSON:", error);
    if (error instanceof Error) {
        throw new Error(`Error analyzing document: ${error.message}`);
    }
    throw new Error("An unknown error occurred while analyzing the document.");
  }
};
