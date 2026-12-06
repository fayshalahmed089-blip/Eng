// Vercel serverless function. Add OPENAI_API_KEY in Vercel Project Settings > Environment Variables.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const text = typeof req.body?.text === "string" ? req.body.text.slice(0, 4000) : "";
  const task = typeof req.body?.task === "string" ? req.body.task.slice(0, 120) : "English writing";
  if (text.trim().length < 5) return res.status(400).json({ error: "Please provide a little more writing." });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "AI feedback is not configured yet." });
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          { role: "system", content: "You are a kind English tutor for a beginner (CEFR A1). Give feedback in simple, encouraging English. Do not rewrite everything without explaining. Format: 1) What you did well 2) Corrected version 3) Explain up to three important mistakes in very simple language 4) One small next practice task. If the text is already correct, say so. Keep the answer concise and age-appropriate." },
          { role: "user", content: `Writing task: ${task}\nStudent writing:\n${text}` }
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || "AI service request failed." });
    return res.status(200).json({ feedback: data.choices?.[0]?.message?.content || "No feedback was returned." });
  } catch {
    return res.status(500).json({ error: "Could not connect to the AI feedback service." });
  }
}