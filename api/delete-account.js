import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";

const client = new ConvexHttpClient(process.env.CONVEX_URL);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username is required." });
    }

    await client.action(api.auth.deleteAccount, { username });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to delete account." });
  }
}
