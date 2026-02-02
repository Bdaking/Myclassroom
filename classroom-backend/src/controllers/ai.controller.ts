import { Request, Response } from "express";
import { runAiAgent } from "../ai/agent";

export async function aiChat(req: Request, res: Response) {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message required" });
  }

  try {
    const reply = await runAiAgent(message);
    return res.json({ reply });
  } catch (err: any) {
    console.error("Gemini AI error:", err);

    // Handle Safety/Quota issues
    if (err?.message?.includes("429")) {
      return res
        .status(429)
        .json({ error: "Gemini quota exceeded. Try again in a minute." });
    }

    return res.status(500).json({ error: "Gemini service failed to respond." });
  }
}
