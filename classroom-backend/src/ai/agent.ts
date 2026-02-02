import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function runAiAgent(message: string): Promise<string> {
  // Use the 2026 stable identifier: "gemini-2.5-flash"
  // OR the newest preview: "gemini-3-flash-preview"
  const MODEL_NAME = "gemini-2.5-flash";

  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  try {
    // We combine system instructions into the prompt for maximum compatibility
    const prompt = `System: You are a helpful classroom assistant.
User: ${message}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) throw new Error("AI response was empty");
    return text;
  } catch (error: any) {
    // Emergency Fallback: If 2.5 isn't available yet, try the Gemini 3 preview
    if (error.status === 404) {
      console.warn("Model 2.5 not found, trying Gemini 3 Preview...");
      const fallbackModel = genAI.getGenerativeModel({
        model: "gemini-3-flash-preview",
      });
      const fallbackResult = await fallbackModel.generateContent(message);
      return fallbackResult.response.text();
    }

    console.error("Gemini API Error Details:", error);
    throw error;
  }
}
