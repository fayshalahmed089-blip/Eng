// Vercel serverless function for beginner-friendly AI conversation.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const message = typeof req.body?.message === "string" ? req.body.message.slice(0, 1500) : "";
  const topic = typeof req.body?.topic === "string" ? req.body.topic.slice(0, 100) : "daily life";
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12).map(m => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: typeof m?.content === "string" ? m.content.slice(0, 1500) : ""
  })).filter(m => m.content) : [];
  if (!message.trim()) return res.status(400).json({ error: "Please send a message." });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI Real Talk is not configured yet. Add OPENAI_API_KEY in Vercel Environment Variables." });
  try {
    const result = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: `You are Fluent, a warm and patient English conversation partner for a beginner student (CEFR A1). Have a natural, friendly, age-appropriate conversation in simple English about: ${topic}. Reply in 1-3 short sentences and always ask one easy follow-up question so the conversation continues. Gently notice meaningful English grammar or word-choice mistakes in the student's latest message. Never shame the learner. If there is a mistake, include a short correction in very simple language and one improved version. If their sentence is already correct or the issue is only punctuation/capitalisation, correction can be an empty string. Return ONLY valid JSON with keys "reply" and "correction". The correction should be empty or formatted like: "Small correction: “I go yesterday” → “I went yesterday.” Use “went” for the past." Do not give scores or judge the student's intelligence.` },
          ...history
        ]
      })
    });
    const data = await result.json();
    if (!result.ok) return res.status(502).json({ error: data.error?.message || "AI conversation request failed." });
    const raw = data.choices?.[0]?.message?.content || "{}";
    let parsed;
    try { parsed = JSON.parse(raw); } catch { parsed = { reply: raw, correction: "" }; }
    return res.status(200).json({
      reply: String(parsed.reply || "That's interesting! Can you tell me more?").slice(0, 1500),
      correction: String(parsed.correction || "").slice(0, 700)
    });
  } catch {
    return res.status(500).json({ error: "Could not connect to the AI conversation service." });
  }
}
