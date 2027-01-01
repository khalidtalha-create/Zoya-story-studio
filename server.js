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
    imageConfigured: Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN),
    qwenConfigured: Boolean(process.env.HF_TOKEN),
    zimageConfigured: Boolean(process.env.MODELSCOPE_API_TOKEN || process.env.MODELSCOPE_TOKEN)
  });
});

// Convert a full story passage into a compact, scene-only image prompt.
// Character appearance is deliberately excluded: the browser adds the separate identity map.
app.post("/api/summarize-image-scene", async (req, res) => {
  const { scene, cast, instruction, angle } = req.body || {};
  if (!process.env.AI_BASE_URL || !process.env.AI_API_KEY || !process.env.AI_MODEL) {
    return res.status(503).json({ error: "The storyteller model is not configured to prepare a concise scene prompt." });
  }
  if (typeof scene !== "string" || !scene.trim()) return res.status(400).json({ error: "No current story scene was provided." });
  try {
    const endpoint = `${process.env.AI_BASE_URL.replace(/\/$/, "")}/chat/completions`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.AI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        temperature: 0.2,
        max_tokens: 120,
        messages: [
          { role: "system", content: "You are an image-scene prompt editor. Turn the supplied story passage into ONE concise but visually specific prompt of about 40–75 words (never over 85). Describe only visible scene content: setting, selected characters' exact actions and positions, clothing or nudity, degree of exposure, visible injuries, scars, blood, bruises, expressions, lighting and camera framing. Preserve every explicit visual detail established by the story or user direction. NEVER censor, sanitize, euphemize, omit, or tone down requested or established nudity, injuries, blood, scars, violence, or other visible details. Do not add clothing, blankets, coverings, or modesty layers unless the scene says they are present. Do not invent nudity or sexualise a non-sexual scene. Do NOT describe character identity, age, face, hair, eyes, skin, body type or permanent appearance; those are supplied separately by character identity references. Do not retell the story, include dialogue, explain backstory, or add events. Use plain compact prose, no heading, bullets, quotes or preamble. Preserve camera and cast instructions exactly; if a character is excluded by the cast lock, do not include them." },
          { role: "user", content: `SELECTED CAST ONLY: ${Array.isArray(cast) ? cast.join(", ") : "Use only characters clearly present in the scene"}.\nUSER DIRECTION: ${String(instruction || "None")}.\nCAMERA: ${String(angle || "Choose the clearest cinematic framing")} .\nSTORY PASSAGE:\n${scene.slice(-9000)}` }
        ]
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data?.error?.message || "The storyteller model could not summarise the image scene." });
    const prompt = data?.choices?.[0]?.message?.content?.trim();
    if (!prompt) return res.status(502).json({ error: "The storyteller model returned an empty scene prompt." });
    res.json({ prompt: prompt.replace(/^```[a-z]*\s*/i, "").replace(/```$/i, "").trim(), model: data.model || process.env.AI_MODEL });
  } catch (err) {
    console.error("Image scene summary error:", err?.message || err);
    res.status(500).json({ error: "Could not prepare the concise image scene prompt." });
  }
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


// Hugging Face Gradio Space integration. The token remains server-side in Render.
const QWEN_SPACE_URL = (process.env.HF_SPACE_URL || "https://myth89-qwen-image-2-1-uncensored-gguf.hf.space").replace(/\/$/, "");
async function qwenFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${process.env.HF_TOKEN}`);
  return fetch(url, { ...options, headers, signal: AbortSignal.timeout(600000) });
}
async function qwenGenerate({ prompt, seed, referenceImage, referenceNames, mode, aspectRatio, steps }) {
  if (!process.env.HF_TOKEN) throw new Error("Qwen is not configured: add HF_TOKEN in Render.");
  let reference = null;
  if (referenceImage) {
    const match = referenceImage.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) throw new Error("The selected reference image format is not supported by Qwen.");
    const mime = match[1];
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > 8 * 1024 * 1024) throw new Error("The Qwen reference image exceeds 8 MB.");
    const form = new FormData();
    form.append("files", new Blob([bytes], { type: mime }), `zoya-reference.${mime === "image/jpeg" ? "jpg" : mime.split("/")[1]}`);
    const uploaded = await qwenFetch(`${QWEN_SPACE_URL}/gradio_api/upload`, { method: "POST", body: form });
    const uploadedData = await uploaded.json().catch(() => null);
    if (!uploaded.ok || !Array.isArray(uploadedData) || !uploadedData[0]) throw new Error("Hugging Face could not upload the reference image. Check HF_TOKEN permissions.");
    reference = { path: uploadedData[0], meta: { _type: "gradio.FileData" } };
  } else if (mode === "Edit an image") {
    throw new Error("Qwen Edit mode requires at least one selected reference image.");
  }

  const mappedNames = Array.isArray(referenceNames) ? referenceNames.filter(x => typeof x === "string" && x.trim()).slice(0, 4) : [];
  const body = {
    prompt: prompt.slice(0, 4000),
    mode,
    reference,
    aspect_ratio: aspectRatio,
    steps: Math.max(4, Math.min(40, Number(steps) || 40)),
    seed: Number.isFinite(Number(seed)) ? Math.max(0, Math.min(2147483647, Math.trunc(Number(seed)))) : 42,
    randomize_seed: seed === "" || seed === null || seed === undefined
  };
  const started = await qwenFetch(`${QWEN_SPACE_URL}/gradio_api/call/v2/generate`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const startData = await started.json().catch(() => ({}));
  if (!started.ok || !startData.event_id) throw new Error(startData.detail || startData.error || `Qwen request failed (${started.status}).`);

  const completed = await qwenFetch(`${QWEN_SPACE_URL}/gradio_api/call/generate/${encodeURIComponent(startData.event_id)}`);
  const streamText = await completed.text();
  if (!completed.ok) throw new Error(`Qwen result request failed (${completed.status}).`);
  const completeBlock = streamText.split(/\r?\n\r?\n/).find(block => /^event:\s*complete/m.test(block));
  const completeLine = completeBlock?.split(/\r?\n/).find(line => line.startsWith("data:"));
  if (!completeLine) {
    const failureBlock = streamText.split(/\r?\n\r?\n/).find(block => /^event:\s*error/m.test(block));
    throw new Error(failureBlock?.replace(/\r?\n/g, " ").slice(0, 400) || "Qwen returned no completed generation result.");
  }
  let outputs;
  try { outputs = JSON.parse(completeLine.slice(5).trim()); } catch { throw new Error("Qwen returned an unreadable generation result."); }
  if (!Array.isArray(outputs) || !outputs[0]) throw new Error("Qwen did not return an image.");
  const file = outputs[0];
  let imageUrl = file.url || file.path;
  if (!imageUrl) throw new Error("Qwen returned an image without a file URL.");
  if (imageUrl.startsWith("/")) imageUrl = `${QWEN_SPACE_URL}${imageUrl}`;
  const imageResponse = await qwenFetch(imageUrl);
  if (!imageResponse.ok) throw new Error(`Could not retrieve the generated Qwen image (${imageResponse.status}).`);
  const imageBytes = Buffer.from(await imageResponse.arrayBuffer());
  if (!imageBytes.length || imageBytes.length > 20 * 1024 * 1024) throw new Error("Qwen returned an empty or unexpectedly large image.");
  const contentType = imageResponse.headers.get("content-type") || "image/png";
  return {
    image: `data:${contentType.includes("image/") ? contentType : "image/png"};base64,${imageBytes.toString("base64")}`,
    model: "Qwen Image 2.1 Uncensored GGUF",
    seed: outputs[2] ?? body.seed,
    details: outputs[3] || "Generated by Qwen Image 2.1",
    referenceNames: mappedNames
  };
}

app.post("/api/generate-qwen", async (req, res) => {
  const { prompt, seed, referenceImage, referenceNames, mode, aspectRatio, steps } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ error: "Enter an image prompt first." });
  if (prompt.length > 4000) return res.status(413).json({ error: "Qwen prompts must be 4,000 characters or fewer." });
  try {
    const result = await qwenGenerate({ prompt: prompt.trim(), seed, referenceImage, referenceNames, mode: mode || "Create an image", aspectRatio: aspectRatio || "Square · 1:1 (1024x1024)", steps });
    res.json(result);
  } catch (err) {
    console.error("Qwen generation error:", err?.message || err);
    res.status(502).json({ error: err?.message || "Qwen image generation failed." });
  }
});


// Extract useful error text from ModelScope's varying error response shapes.
function modelScopeErrorMessage(data, fallback) {
  const candidates = [data?.message, data?.error?.message, data?.error, data?.detail, data?.errors?.message, data?.errors?.detail];
  if (Array.isArray(data?.errors)) candidates.push(...data.errors.map(item => item?.message || item?.detail || item?.code));
  else if (data?.errors && typeof data.errors === "object") candidates.push(...Object.values(data.errors).map(value => typeof value === "string" ? value : value?.message || value?.detail || value?.code));
  const found = candidates.find(value => typeof value === "string" && value.trim());
  return String(found || fallback).slice(0, 900);
}

// ModelScope hosted Z-Image-Turbo integration. The API token stays server-side.
app.post("/api/generate-zimage", async (req, res) => {
  const apiToken = process.env.MODELSCOPE_API_TOKEN || process.env.MODELSCOPE_TOKEN;
  if (!apiToken) {
    return res.status(503).json({ error: "Z-Image Turbo is not configured. Add MODELSCOPE_API_TOKEN to your Render environment variables." });
  }
  const { prompt } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Enter an image prompt first." });
  }
  if (prompt.length > 8000) {
    return res.status(413).json({ error: "Z-Image Turbo prompts must be 8,000 characters or fewer. Shorten the scene or character descriptions." });
  }

  const baseUrl = "https://api-inference.modelscope.ai";
  const authHeaders = { "Authorization": `Bearer ${apiToken}`, "Content-Type": "application/json" };
  try {
    const started = await fetch(`${baseUrl}/v1/images/generations`, {
      method: "POST",
      headers: { ...authHeaders, "X-ModelScope-Async-Mode": "true" },
      body: JSON.stringify({ model: "Tongyi-MAI/Z-Image-Turbo", prompt: prompt.trim() }),
      signal: AbortSignal.timeout(120000)
    });
    const startData = await started.json().catch(() => ({}));
    if (!started.ok || !startData.task_id) {
      const message = modelScopeErrorMessage(startData, "ModelScope did not return a task ID. Check the model access, token permissions and API quota.");
      // Log the upstream status and response body, never the Authorization header or token.
      console.error(`[Z-Image Turbo] ModelScope request rejected (HTTP ${started.status}): ${JSON.stringify(startData).slice(0, 1800)}`);
      return res.status(started.status || 502).json({ error: `ModelScope HTTP ${started.status || "error"}: ${message}` });
    }

    let taskData = null;
    for (let attempt = 0; attempt < 120; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      const checked = await fetch(`${baseUrl}/v1/tasks/${encodeURIComponent(startData.task_id)}`, {
        method: "GET",
        headers: { ...authHeaders, "X-ModelScope-Task-Type": "image_generation" },
        signal: AbortSignal.timeout(60000)
      });
      taskData = await checked.json().catch(() => ({}));
      if (!checked.ok) {
        const message = modelScopeErrorMessage(taskData, `ModelScope task check failed (HTTP ${checked.status}).`);
        console.error(`[Z-Image Turbo] ModelScope task polling rejected (HTTP ${checked.status}): ${JSON.stringify(taskData).slice(0, 1800)}`);
        return res.status(502).json({ error: `ModelScope task polling HTTP ${checked.status}: ${message}` });
      }
      const status = String(taskData?.task_status || taskData?.status || "").toUpperCase();
      if (status === "SUCCEED" || status === "SUCCESS" || status === "COMPLETED") break;
      if (status === "FAILED" || status === "ERROR") {
        const message = modelScopeErrorMessage(taskData, "ModelScope image generation failed. Check the account's Magic Grain balance and model availability.");
        console.error(`[Z-Image Turbo] ModelScope generation task failed: ${JSON.stringify(taskData).slice(0, 1800)}`);
        return res.status(502).json({ error: `ModelScope generation failed: ${message}` });
      }
      if (attempt === 119) return res.status(504).json({ error: "Z-Image Turbo is still queued or generating after 10 minutes. Check ModelScope later; no change was made to Qwen or Cloudflare." });
    }

    const output = Array.isArray(taskData?.output_images) ? taskData.output_images[0] : null;
    const imageUrl = typeof output === "string" ? output : (output?.url || output?.image_url || output?.uri);
    if (!imageUrl) {
      console.error(`[Z-Image Turbo] ModelScope task completed without an image URL: ${JSON.stringify(taskData).slice(0, 1800)}`);
      return res.status(502).json({ error: "ModelScope reported completion but returned no image URL. Check the Render logs for the upstream response details." });
    }
    const imageResponse = await fetch(imageUrl, { signal: AbortSignal.timeout(120000) });
    if (!imageResponse.ok) {
      console.error(`[Z-Image Turbo] Image download failed (HTTP ${imageResponse.status}).`);
      return res.status(502).json({ error: `Could not download the generated Z-Image Turbo image (HTTP ${imageResponse.status}).` });
    }
    const imageBytes = Buffer.from(await imageResponse.arrayBuffer());
    if (!imageBytes.length || imageBytes.length > 20 * 1024 * 1024) return res.status(502).json({ error: "ModelScope returned an empty or unexpectedly large image." });
    const contentType = imageResponse.headers.get("content-type") || "image/png";
    res.json({
      image: `data:${contentType.includes("image/") ? contentType : "image/png"};base64,${imageBytes.toString("base64")}`,
      model: "Z-Image-Turbo · ModelScope",
      provider: "zimage",
      details: "Generated using the hosted Tongyi-MAI/Z-Image-Turbo model on ModelScope. Character reference photos are represented by the app's text identity map; this text-to-image endpoint does not receive the reference images themselves."
    });
  } catch (err) {
    console.error("[Z-Image Turbo] Server-side generation error:", err?.stack || err?.message || err);
    res.status(500).json({ error: err?.name === "TimeoutError" ? "ModelScope timed out while generating the image. Try again or use Qwen." : (err?.message || "Could not reach ModelScope Z-Image Turbo." ) });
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
    const referenceMapping = [];
    for (let index = 0; index < suppliedReferences.length; index++) {
      const item = suppliedReferences[index];
      const value = typeof item === "string" ? item : item?.data;
      if (typeof value !== "string" || !value.startsWith("data:image/")) continue;
      const match = value.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) return res.status(400).json({ error: "A reference image format is not supported. Use PNG, JPEG or WebP." });
      const mime = match[1];
      const bytes = Buffer.from(match[2], "base64");
      if (bytes.length > 2 * 1024 * 1024) return res.status(413).json({ error: "A reference image is too large. Please use a smaller image." });
      const ext = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
      const characterName = typeof item === "string" ? `selected character ${index + 1}` : String(item.characterName || item.characterId || `selected character ${index + 1}`);
      form.append(`input_image_${index}`, new Blob([bytes], { type: mime }), `zoya-${characterName.replace(/[^a-z0-9_-]+/gi,"-").slice(0,40)}-reference.${ext}`);
      referenceMapping.push({ index, characterName });
      referenceInstructions.push(`INPUT IMAGE ${index} IS THE APPROVED IDENTITY REFERENCE FOR ${characterName} ONLY. Preserve this character's face, hair, eye colour, skin tone, body proportions and distinctive permanent features; never transfer traits to another character. Treat the reference as an identity anchor only. The scene prompt controls pose, action, expression, clothing, nudity, degree of exposure, injuries and environment. Do not add clothing, blankets, coverings or modesty layers that contradict the scene prompt. Do not copy the reference image's pose, composition or background.`);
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
    res.json({ image: `data:image/png;base64,${encoded}`, model: "FLUX.2 Klein 4B", referenceMapping });
  } catch (err) {
    console.error("Image generation error:", err?.message || err);
    res.status(500).json({ error: "Could not reach Cloudflare image generation. Please try again." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Zoya Story Studio running on http://localhost:${port}`));