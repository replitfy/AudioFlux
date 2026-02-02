import { GoogleGenAI } from "@google/genai";
import { blobToBase64 } from "./audioService";

export const analyzeAudioContent = async (audioBlob: Blob): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "Chave de API não configurada. Não é possível analisar.";
    }

    const ai = new GoogleGenAI({ apiKey });
    const base64Data = await blobToBase64(audioBlob);

    // Using gemini-3-flash-preview as it is a fast multimodal model suitable for this task
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/mp3',
              data: base64Data
            }
          },
          {
            text: "Ouça este arquivo de áudio. Forneça um resumo curto (máximo 50 palavras) do que é ouvido (fala, música, efeitos sonoros). Se for música, sugira o gênero. Responda em Português."
          }
        ]
      }
    });

    return response.text || "Sem resposta da IA.";
  } catch (error: any) {
    console.error("Erro na Gemini API:", error);
    return "Falha na análise de IA. Verifique sua chave ou tente novamente.";
  }
};
