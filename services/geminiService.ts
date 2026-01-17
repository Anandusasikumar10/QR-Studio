
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const optimizeContent = async (text: string, type: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `As an expert in digital marketing and information design, optimize the following content for a QR code. 
    The goal is to keep the text concise (to make the QR code less dense and easier to scan) while maintaining all essential information.
    
    Content Type: ${type}
    Input: ${text}
    
    Provide a JSON response with:
    - optimizedText: The shortened, scan-friendly version.
    - suggestion: A short reason why this is better.
    - cta: A catchy 3-5 word call-to-action for the QR code design.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optimizedText: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          cta: { type: Type.STRING },
        },
        required: ["optimizedText", "suggestion", "cta"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return null;
  }
};

export const generateVCardString = (data: any) => {
  return `BEGIN:VCARD
VERSION:3.0
N:${data.lastName};${data.firstName};;;
FN:${data.firstName} ${data.lastName}
ORG:${data.organization}
TEL;TYPE=CELL:${data.phone}
EMAIL:${data.email}
URL:${data.url}
END:VCARD`;
};

export const generateWiFiString = (data: any) => {
  return `WIFI:S:${data.ssid};T:${data.encryption};P:${data.password};;`;
};
