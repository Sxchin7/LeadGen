export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { vertical, location, turnover, other } = req.body;

  const prompt = `
Generate 20 real business leads that match the following criteria:
- Location: ${location}
- Sector/Industry: ${vertical}
- Annual turnover: ${turnover}
- Additional criteria: ${other}

Return the response strictly as a JSON array in this format:
[
  {
    "leadName": "Actual registered company or business name",
    "leadScore": "Integer from 1 to 10 indicating lead quality",
    "email": "Actual business email",
    "phone": "Actual business phone number",
    "rationale": "Brief explanation why this lead matches the criteria"
  }
]
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    text = text.replace(/```json|```/g, "").trim();

    const leads = JSON.parse(text);
    res.status(200).json(leads);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch data from Gemini" });
  }
}
