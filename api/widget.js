export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "The OpenAI API key is not configured in Vercel." });
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt || prompt.length > 3000) return res.status(400).json({ error: "Enter a widget description (maximum 3,000 characters)." });

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: "Design a useful interactive widget for a luxury editorial digital planner. Return JSON only with title, description, kind, background, accent, interaction, and items. kind must be one of note, habit, mood, water, metric, checklist. background and accent must be hex colours. items must be an array of up to 8 short checklist labels. Do not return code, HTML, CSS, scripts, or URLs. Use restrained chocolate, cream, ivory and antique gold styling unless the user requests otherwise.",
        input: prompt
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "OpenAI request failed." });
    const output = (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\\n");
    let widget;
    try { widget = JSON.parse(output); } catch { return res.status(502).json({ error: "The AI returned an unreadable widget design. Please try again." }); }
    const allowed = new Set(["note", "habit", "mood", "water", "metric", "checklist"]);
    if (!widget || !allowed.has(widget.kind)) return res.status(502).json({ error: "The AI returned an unsupported widget type." });
    if (!Array.isArray(widget.items)) widget.items = [];
    widget.items = widget.items.slice(0, 8).map(x => String(x).slice(0, 100));
    return res.status(200).json({ widget });
  } catch {
    return res.status(500).json({ error: "Could not reach the AI service. Try again shortly." });
  }
}
