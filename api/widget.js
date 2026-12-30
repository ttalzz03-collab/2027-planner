export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "OPENAI_API_KEY is not configured on the server." });

  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt || prompt.length > 3000) {
    return res.status(400).json({ error: "Enter a widget description (maximum 3,000 characters)." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: [
          "You design widgets for a luxury editorial 2027 life planner.",
          "Return concise, valid JSON only, with keys: title, description, kind, accent, background, interaction.",
          "kind must be one of: note, habit, mood, water, metric, checklist.",
          "Do not return HTML, JavaScript, CSS, scripts, URLs, or executable code.",
          "Use accessible, calm, elegant design. Colours must be hex values."
        ].join(" "),
        input: prompt
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: payload.error?.message || "OpenAI request failed." });
    }

    const output = (payload.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\\n");

    let widget;
    try { widget = JSON.parse(output); }
    catch { return res.status(502).json({ error: "The AI returned an unreadable widget description. Please try again." }); }

    const allowedKinds = new Set(["note", "habit", "mood", "water", "metric", "checklist"]);
    if (!widget || !allowedKinds.has(widget.kind)) {
      return res.status(502).json({ error: "The AI returned an unsupported widget type." });
    }
    return res.status(200).json({ widget });
  } catch (error) {
    return res.status(500).json({ error: "Could not reach the AI service. Try again shortly." });
  }
}
