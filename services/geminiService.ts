
import { GoogleGenAI, Type } from "@google/genai";
import { Complaint, RecoveredVehicle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Simple extraction task: gemini-3-flash-preview is suitable
  async extractVehicleInfoFromImage(base64Image: string) {
    const prompt = "Extract the vehicle registration number, engine number (if visible), and the brand/model of the vehicle from this image. Return the data in valid JSON format.";
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Image
                }
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vehicleNumber: { type: Type.STRING },
              engineNumber: { type: Type.STRING },
              brand: { type: Type.STRING },
              color: { type: Type.STRING }
            }
          }
        }
      });
      // Correctly access .text property
      const text = response.text?.trim();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error("OCR Error:", error);
      return null;
    }
  },

  // Complex reasoning task: Switching to gemini-3-pro-preview
  async analyzeMatching(recovered: Partial<RecoveredVehicle>, complaints: Complaint[]) {
    const prompt = `
      Compare this recovered vehicle detail with the list of stolen vehicle complaints.
      Recovered Detail: Engine ${recovered.engineNumber}, Chassis ${recovered.chassisNumber}.
      Stolen Complaints: ${JSON.stringify(complaints.map(c => ({ id: c.id, engine: c.engineNumber, chassis: c.chassisNumber, desc: `${c.color} ${c.brand} ${c.type}` })))}
      
      Return a JSON object indicating if there's a match, the match percentage, and which complaint ID it matches.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasMatch: { type: Type.BOOLEAN },
              matchId: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            },
            required: ["hasMatch", "confidence"]
          }
        }
      });
      // Correctly access .text property
      const text = response.text?.trim();
      return text ? JSON.parse(text) : { hasMatch: false, confidence: 0 };
    } catch (error) {
      console.error("Gemini Error:", error);
      return { hasMatch: false, confidence: 0 };
    }
  },

  // Complex reasoning task: Switching to gemini-3-pro-preview
  async generateHeatmapInsights(complaints: Complaint[]) {
    const prompt = `Analyze these vehicle theft locations and provide a brief summary of high-risk zones and trends. 
    Data: ${JSON.stringify(complaints.map(c => ({ place: c.placeOfTheft, date: c.dateOfTheft })))}`;
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt
      });
      // Correctly access .text property
      return response.text || "Unable to generate insights at this moment.";
    } catch (error) {
      return "Unable to generate insights at this moment.";
    }
  }
};
