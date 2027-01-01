Zoya Story Studio — v4.13 update

1. Short, scene-only automatic image prompts
- Current-scene image generation now condenses the latest story passage into one concise visual prompt (target 30–60 words; hard cap 70 words from the summariser).
- The scene prompt describes only the visible moment: setting, selected characters' actions and positions, clothing or nudity when established, injuries, expressions, lighting and camera framing.
- Character appearance is deliberately excluded from the scene prompt. Approved character reference images and the separate Qwen CHARACTER IDENTITY MAP supply face, hair, eyes, skin, build and distinctive features.
- Adds a compact cinematic dark-fantasy / realistic-anatomy / painterly-photorealism style direction.

2. Cast and camera controls preserved
- Character-only requests such as “make an image of Zoya only in the current scene” remain exact cast locks.
- Multiple selected characters, manual cast adjustments and recognised camera angles remain supported.
- Changing the cast refreshes the short scene prompt so excluded characters are not left in its wording.
- Qwen and Cloudflare continue to receive the same short scene description; Qwen still adds the separate identity map and Cloudflare still uses the selected character reference images.

3. Technical change
- Adds /api/summarize-image-scene, which uses the existing configured AI_BASE_URL, AI_API_KEY and AI_MODEL to produce a compact scene prompt before image generation.
- No new environment variables, services, packages or API keys are required.
- Existing Qwen primary / Cloudflare fallback, reference-image storage, seeds, archive, story generation and character/world data are preserved.

Deployment
- Replace the existing project with this v4.13 build and redeploy on Render.
- Keep all existing environment variables and values unchanged, including AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.
- Existing browser data and saved character references are preserved; do not clear local storage or IndexedDB.
