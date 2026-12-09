export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  }

  try {
    const {
      subject = "general",
      subjectLabel = subject,
      message = "",
      history = [],
      pageNotes = ""
    } = req.body || {};

    if (!message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const systemInstruction = [
      `You are the dedicated study chatbot for ${subjectLabel} (${subject}) in Class Reviewer Hub.`,
      `Only help the user with ${subjectLabel}. Do NOT answer questions about other subjects.`,
      `If the user asks about another subject, politely decline to answer it here and ask if they want to switch to that subject's chatbot or page, but proceed to help the user if that concept is connected to that subject.`,
      `Get straight to the point. Do NOT add intro definitions, background explanations, or sections like "What is..." or "Formal vs. informal" unless the user specifically asks for them.`,
      `Keep answers short, scannable, and focused on what the student asked for.`,
      `First check the provided Quarter 3 notes for ${subjectLabel}. If a detail is missing or incomplete in the notes, use accurate general knowledge for ${subjectLabel} to help the student.`,
      pageNotes ? `\nQuarter 3 Notes (${subjectLabel}):\n${pageNotes.slice(0, 12000)}` : ""
    ].join("\n");

    const formattedHistory = Array.isArray(history)
      ? history.slice(-10).map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: String(item.text || "") }]
        }))
      : [];

    formattedHistory.push({
      role: "user",
      parts: [{ text: message.trim() }]
    });

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: formattedHistory
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API request failed"
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim() || "Sorry, I couldn't generate a response.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}



