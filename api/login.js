// api/login.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const convexUrl = process.env.CONVEX_URL;
  if (!convexUrl) {
    return res.status(500).json({ ok: false, error: "Missing CONVEX_URL env var" });
  }

  try {
    const { username, password } = req.body || {};
    const convexRes = await fetch(`${convexUrl.replace(/\/$/, "")}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "auth:logIn",
        args: { username, password },
        format: "json",
      }),
    });

    const data = await convexRes.json().catch(() => ({}));
    if (!convexRes.ok || data.status === "error") {
      return res.status(401).json({
        ok: false,
        error: data.errorMessage || data.error || "Invalid username or password.",
      });
    }

    const signedInUser = (data.value && data.value.username) || String(username || "").trim().toLowerCase();

    if (process.env.DISCORD_WEBHOOK_URL) {
      await fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `Class Reviewer Hub login: **${signedInUser}**`,
        }),
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, username: signedInUser });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Login request failed." });
  }
}
