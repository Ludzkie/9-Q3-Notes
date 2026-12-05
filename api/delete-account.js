// api/delete-account.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const convexUrl = process.env.CONVEX_URL;
  if (!convexUrl) {
    return res.status(500).json({ ok: false, error: "Missing CONVEX_URL env var" });
  }

  try {
    const { username } = req.body || {};
    if (!username) {
      return res.status(400).json({ ok: false, error: "Username is required." });
    }

    const convexRes = await fetch(`${convexUrl.replace(/\/$/, "")}/api/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "auth:deleteAccount",
        args: { username },
        format: "json",
      }),
    });

    const data = await convexRes.json().catch(() => ({}));
    if (!convexRes.ok || data.status === "error") {
      return res.status(400).json({
        ok: false,
        error: data.errorMessage || data.error || "Failed to delete account.",
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Delete account request failed." });
  }
}
