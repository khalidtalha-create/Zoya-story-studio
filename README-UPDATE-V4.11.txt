Zoya Story Studio — v4.11 update

This update is based on v4.10 and keeps the existing Render/provider configuration.

1. Story response context optimisation
- Sends the ten most recent non-Auto conversation messages instead of up to 24.
- Drops redundant historical AUTO command messages while retaining the latest AUTO command.
- The current scene remains separately supplied in the system prompt, along with the World Bible, selected/relevant character profiles, POV rules, Zoya continuity, and persistent development ledger.
- This reduces repeated conversation context; actual response time still depends on the selected free model, provider queue and generated scene length. No fixed latency is guaranteed.

2. Cloudflare character-reference mapping
- Saved references retain their character ID and name when selected for generation.
- Each Cloudflare input_image_N is explicitly mapped to its character in the prompt.
- Instructions distinguish character identity from scene clothing, pose, expression and setting.
- Up to four references are still sent, within the existing FLUX.2 Klein reference-image limit.

3. Qwen character-reference mapping
- Up to four selected character references are assembled into a labelled identity sheet, with each panel labelled by character name.
- The sheet is uploaded to the existing Qwen Space as its reference image; character names are also included in the prompt mapping.
- When a reference sheet is present during a Create request, the request uses Qwen's image-edit/reference path so the reference is actually supplied to the model while the prompt asks for a new scene. This may influence composition; it cannot guarantee exact identity preservation.
- Qwen still accepts one reference input, so the labelled sheet is used to carry multiple character identities in that single input.
- Qwen requests that exceed the endpoint's 4,000-character prompt limit after mapping are stopped with a clear message rather than silently truncated.

Deployment
- Replace the existing project with this v4.11 build and redeploy on Render.
- Keep all existing environment variables and values unchanged, including AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.
- No new environment variables are required.
- Existing browser data and saved character references are preserved; do not clear local storage or IndexedDB.

Important: image-model reference adherence is probabilistic. Explicit mapping improves the instructions and delivery of references, but neither Qwen nor Cloudflare can be guaranteed to reproduce a character perfectly in every generation.
