Zoya Story Studio — v4.14 update

1. Same automatic scene-prompt pipeline for both image providers
- Current-scene prompts are condensed once into a concise, visually specific scene description and that same scene description is sent to Qwen Image 2.1 and Cloudflare FLUX.2 Klein 4B.
- Qwen continues to receive its separate character identity map and reference sheet.
- Cloudflare continues to receive approved per-character identity reference images with separate identity-only instructions.
- Qwen-to-Cloudflare fallback uses the same concise scene prompt and the same selected character references.

2. Preserve explicit visual details in the app's prompt preparation
- The scene editor is instructed not to censor, sanitize, euphemize, omit or tone down requested or story-established visual details such as nudity, degree of exposure, injuries, scars, blood, bruises and violence.
- It must not add clothing, blankets, coverings or modesty layers that contradict the scene.
- It must not invent nudity or sexualise a non-sexual scene.
- Character identity remains separate from scene content; selected cast and camera instructions remain authoritative.

3. Prompt size and description quality
- The scene prompt target is now approximately 40–75 words, with an 85-word ceiling, to retain useful visual specificity without duplicating the identity map.
- The client accepts up to 750 characters for the generated scene description and adds only a short shared style line.

Important provider limitation
- The app does not deliberately censor or rewrite these scene details. Qwen, Cloudflare, or their underlying image models may still independently reject or alter content under their own provider-side safety systems. The app cannot override those controls or guarantee every detail will render.

Deployment
- Replace the existing project with this v4.14 build and redeploy on Render.
- Keep all existing environment variables and values unchanged.
- Existing browser data, story, character profiles, saved references and image archive are preserved. Do not clear local storage or IndexedDB.
