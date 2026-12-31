Zoya Story Studio — v4.12 update

1. Main Story page image generation
- Generate current scene now builds a prompt from the latest story scene and immediately generates an image.
- Image generation uses the Story image provider selector (Qwen, Cloudflare or automatic Qwen-to-Cloudflare fallback).
- The prepared prompt and generated image remain visible in the Story panel; the prompt can still be edited, copied or saved.

2. Natural-language image commands
- Type commands such as “make an image of Zoya only in the current scene” into the Story direction box and press Send. The command is intercepted as an image request and does not advance or alter the story.
- Character names in the request become an exact cast lock. “Zoya only” therefore excludes every other character, even if they appear in the story passage. Multiple named characters are supported.
- Camera directions are recognised, including “from her back”, “from behind”, “rear view”, “front view” and “side view”. The camera direction is added to the generated prompt.
- The same prepared prompt and exact cast are sent to either Qwen or Cloudflare, including automatic fallback. Existing character reference mapping remains in place.

3. Shorter Qwen prompts
- Story image prompts are more compact and reserve room for the Qwen character identity map, reducing the previous 4,000-character overflow.
- The prompt still carries character identity, current-scene continuity, cast restrictions and camera direction.

4. Minimise composer buttons
- Added a Hide buttons / Show buttons control to the Story composer. It collapses the Draw/Continue/Auto/Send action row and remembers the preference on the device.

Deployment
- Replace the existing project with this v4.12 build and redeploy on Render.
- Keep all existing environment variables and values unchanged, including AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.
- No new environment variables are required.
- Existing browser data and saved character references are preserved; do not clear local storage or IndexedDB.

Note
- Camera framing and character adherence remain model-dependent; prompt instructions and reference mapping improve direction but cannot guarantee pixel-perfect results.
