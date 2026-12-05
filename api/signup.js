// api/signup.js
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
        path: "auth:signUp",
        args: { username, password },
        format: "json",
      }),
    });

    const data = await convexRes.json().catch(() => ({}));
    if (!convexRes.ok || data.status === "error") {
      return res.status(400).json({
        ok: false,
        error: data.errorMessage || data.error || "Could not create account.",
      });
    }

    const createdUser = (data.value && data.value.username) || String(username || "").trim().toLowerCase();

    if (process.env.DISCORD_WEBHOOK_URL) {
      await fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `New Class Reviewer Hub account: **${createdUser}**`,
        }),
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, username: createdUser });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Sign-up request failed." });
  }
}
