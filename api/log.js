import { Redis } from "@upstash/redis";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { choice, detail, page, createdAt } = req.body || {};
    const allowed = new Set(["yes", "think", "yes_after_prompt", "still_thinking"]);
    if (!allowed.has(choice)) return res.status(400).json({ error: "Invalid choice" });

    // Stores only the button choice and timestamp; no name, email or message content.
    const redis = Redis.fromEnv();
    const event = {
      choice,
      detail: String(detail || "").slice(0, 120),
      page: String(page || "Danya Premium").slice(0, 40),
      createdAt: createdAt || new Date().toISOString()
    };
    await redis.lpush("danya-premium:choices", JSON.stringify(event));
    await redis.ltrim("danya-premium:choices", 0, 99);
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Danya Premium log error:", error);
    return res.status(500).json({ error: "Logging is not configured" });
  }
}