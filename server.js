import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({
    configured: Boolean(process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.AI_MODEL),
    model: process.env.AI_MODEL || null
  });
});

app.post("/api/chat", async (req, res) => {
  const { messages, systemPrompt } = req.body || {};
  if (!process.env.AI_BASE_URL || !process.env.AI_API_KEY || !process.env.AI_MODEL) {
    return res.status(503).json({ error: "Add AI_BASE_URL, AI_API_KEY and AI_MODEL to your .env file first." });
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "No conversation messages were provided." });
  }
  try {
    const endpoint = `${process.env.AI_BASE_URL.replace(/\/$/, "")}/chat/completions`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [
          { role: "system", content: systemPrompt || "You are a thoughtful collaborative fantasy storyteller." },
          ...messages
        ],
        temperature: 0.85
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || "The AI provider returned an error." });
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) return res.status(502).json({ error: "The provider returned no message." });
    res.json({ reply, model: data.model || process.env.AI_MODEL });
  } catch (err) {
    res.status(500).json({ error: "Could not reach the AI provider. Check the server and provider settings." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Zoya Story Studio running on http://localhost:${port}`));