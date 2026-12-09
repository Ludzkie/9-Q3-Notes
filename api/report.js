export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return res.status(500).json({ error: "DISCORD_WEBHOOK_URL is not configured" });
  }

  try {
    const { subject = "Unknown", feedback = "", recentChat = "" } = req.body || {};

    if (!feedback.trim()) {
      return res.status(400).json({ error: "Feedback message is required" });
    }

    const payload = {
      username: "Class Reviewer Hub",
      embeds: [
        {
          title: `New Report — ${String(subject).slice(0, 100)}`,
          color: 0x00f5d4,
          fields: [
            {
              name: "Feedback / Issue",
              value: String(feedback).trim().slice(0, 1000)
            },
            {
              name: "Recent Chat Context",
              value: String(recentChat || "None").slice(0, 1000)
            }
          ],
          timestamp: new Date().toISOString()
        }
      ]
    };

    const discordRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!discordRes.ok) {
      return res.status(502).json({ error: "Failed to deliver report to Discord" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}


