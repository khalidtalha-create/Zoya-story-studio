Zoya Story Studio — v4.15 update

NEW: Z-Image-Turbo via ModelScope
- Adds Z-Image Turbo as a selectable image provider in both Image Studio and the current-story image workflow.
- Uses the official hosted ModelScope API model ID: Tongyi-MAI/Z-Image-Turbo.
- Adds POST /api/generate-zimage. The server submits an asynchronous image-generation task, polls its status, downloads the completed image and returns it to the existing Visual Archive.
- ModelScope access tokens stay on the server. Do not put the token in public/index.html, public/app.js or browser storage.
- Add MODELSCOPE_API_TOKEN to Render Environment using a token created in your ModelScope account. The app also accepts MODELSCOPE_TOKEN as an alternative variable name.
- ModelScope currently lists a cost of 1 Magic Grain per API call for this model. Check your own account's balance, free allowance and current terms before generating; no daily free quota is guaranteed by this app.

Character identity and reference images
- Z-Image Turbo receives the same concise scene prompt plus a separate written identity map generated from the selected characters' saved appearance descriptions. This helps preserve Zoya's white hair, cobalt eyes and permanent scars, and keeps multi-character identities separate.
- The documented hosted ModelScope text-to-image endpoint does not accept the app's uploaded reference-image files. Those photos are therefore NOT sent to ModelScope; they remain available to Qwen and Cloudflare exactly as before.
- Z-Image Turbo is text-to-image only in this integration. Choose Qwen for the existing reference-sheet image-edit workflow.
- Seed, Qwen step count and Qwen aspect-ratio controls are not passed to the hosted Z-Image endpoint because the documented endpoint example exposes only model and prompt.

Existing providers preserved
- Qwen Image 2.1 Uncensored GGUF remains available and unchanged.
- Cloudflare FLUX.2 Klein 4B remains available and unchanged.
- Automatic mode remains the existing Qwen-first, Cloudflare-fallback workflow; it does not silently send images to ModelScope. Select Z-Image Turbo explicitly when you want to use it.
- Story generation, scene summarisation, cast locks, camera-angle instructions, character appearance descriptions, permanent-scar canon, local reference storage, Visual Archive, prompts, and existing provider environment variables are preserved.

Deployment
1. Replace the project files with this v4.15 package and redeploy on Render.
2. In Render → Environment, add MODELSCOPE_API_TOKEN with your ModelScope access token. Keep the value private.
3. Keep all existing environment variables unchanged: AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.
4. After deployment, open Settings / connection status. Z-Image Turbo should show “ready” once the token is configured.
5. In Story Image Provider or Image Studio → Image provider, select “Z-Image Turbo · ModelScope”.

Data safety
- Do not clear browser local storage or IndexedDB. Existing story data, character profiles, saved references and the Visual Archive are stored in the browser and are not replaced by this code update.
- Existing Qwen and Cloudflare routes remain intact. If ModelScope is unavailable or its quota is exhausted, select Qwen or the existing automatic mode.
