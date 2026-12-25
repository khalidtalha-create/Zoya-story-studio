import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "8mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({
    configured: Boolean(process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.AI_MODEL),
    model: process.env.AI_MODEL || null,
    imageConfigured: Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN)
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


app.post("/api/generate-image", async (req, res) => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) {
    return res.status(503).json({ error: "Image generation is not configured. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in Render." });
  }

  const { prompt, seed, referenceImage, referenceImages } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Enter an image prompt first." });
  }
  if (prompt.length > 16000) {
    return res.status(413).json({ error: "The image prompt is too long. Please shorten it." });
  }

  try {
    const form = new FormData();
    form.append("prompt", prompt.trim());
    form.append("width", "1024");
    form.append("height", "1024");
    if (seed !== undefined && seed !== null && String(seed).trim() !== "" && Number.isFinite(Number(seed))) {
      form.append("seed", String(Math.trunc(Number(seed))));
    }

    const suppliedReferences = Array.isArray(referenceImages) ? referenceImages.slice(0, 4) : (typeof referenceImage === "string" ? [referenceImage] : []);
    const referenceInstructions = [];
    for (let index = 0; index < suppliedReferences.length; index++) {
      const value = suppliedReferences[index];
      if (typeof value !== "string" || !value.startsWith("data:image/")) continue;
      const match = value.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) return res.status(400).json({ error: "A reference image format is not supported. Use PNG, JPEG or WebP." });
      const mime = match[1];
      const bytes = Buffer.from(match[2], "base64");
      if (bytes.length > 2 * 1024 * 1024) return res.status(413).json({ error: "A reference image is too large. Please use a smaller image." });
      const ext = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
      form.append(`input_image_${index}`, new Blob([bytes], { type: mime }), `zoya-reference-${index + 1}.${ext}`);
      referenceInstructions.push(`Reference image ${index}: use as an identity guide. Preserve the same face, proportions, hair, skin tone and distinctive permanent scars. Use full-body references for physique and clothing details; use close-up references for facial identity.`);
    }
    if (referenceInstructions.length) {
      form.set("prompt", `${prompt.trim()}\n\nIDENTITY REFERENCE INSTRUCTIONS:\n${referenceInstructions.join("\n")}`);
    }

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiToken}` },
      body: form
    });

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok || payload.success === false) {
      const message = payload?.errors?.map(x => x.message).filter(Boolean).join("; ") || payload?.error || "Cloudflare could not generate the image.";
      return res.status(upstream.status || 502).json({ error: String(message).slice(0, 500) });
    }
    const encoded = payload?.result?.image || payload?.image;
    if (typeof encoded !== "string" || !encoded.length) {
      return res.status(502).json({ error: "Cloudflare returned no image. Please try again." });
    }
    res.json({ image: `data:image/png;base64,${encoded}`, model: "FLUX.2 Klein 4B" });
  } catch (err) {
    console.error("Image generation error:", err?.message || err);
    res.status(500).json({ error: "Could not reach Cloudflare image generation. Please try again." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Zoya Story Studio running on http://localhost:${port}`));