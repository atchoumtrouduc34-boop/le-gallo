
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserProfile, DailyQuote } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDailyQuote = async (profile: UserProfile): Promise<DailyQuote> => {
  const prompt = `
    Tu es une source d'énergie pure, un coach de vie solaire et enivrant.
    Ton style est : poétique, vibrant, joyeux et profondément motivant.
    Tu dois donner à l'utilisateur une envie irrésistible de sourire et d'agir.
    
    L'utilisateur s'appelle ${profile.name}.
    Perception de soi : "${profile.selfPerception}".
    Objectif : "${profile.primaryGoal}".
    Humeur : "${profile.mood}".

    Génère une "Phrase du Jour" (max 15 mots) qui soit une explosion de positivité.
    Elle doit être belle, rythmée et inspirante (pas de phrases bateaux, de la vraie poésie motivante).
    
    Fournis aussi une "Stratégie" (Explanation) de max 30 mots : une petite action joyeuse ou un changement de perspective immédiat.
    
    Réponds UNIQUEMENT en JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING, description: "La phrase inspirante et joyeuse" },
          author: { type: Type.STRING, description: "Signer 'L'Éclaireur' ou un nom évoquant la lumière" },
          explanation: { type: Type.STRING, description: "L'action positive immédiate" },
          tags: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3 hashtags positifs (ex: #Joie, #Lumière)"
          },
          theme: { 
            type: Type.STRING, 
            enum: ['solar', 'vibrant', 'serene', 'festive'],
            description: "L'ambiance visuelle du post"
          }
        },
        required: ["content", "author", "explanation", "tags", "theme"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No content generated");
  }

  const data = JSON.parse(text);
  
  return {
    id: Date.now().toString(),
    ...data
  };
};

export const generateQuoteAudio = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Kore' is gentle, bright, and feminine
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!base64Audio) {
    throw new Error("Audio generation failed");
  }

  return base64Audio;
};
