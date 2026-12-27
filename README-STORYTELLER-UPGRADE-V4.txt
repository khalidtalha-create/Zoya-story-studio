ZOYA STORY STUDIO — CONSOLIDATED STORYTELLER UPGRADE (V4)

This upgrade is based on the previous complete v3 package. It preserves the existing server.js, package.json, Qwen Image 2.1 Hugging Face integration, Cloudflare FLUX.2 Klein 4B integration, and Render environment-variable names.

NEW STORYTELLING FEATURES
- Character POV and a dedicated external Narrator mode.
- Narrator perspectives: third-person limited, third-person omniscient, and cinematic/external.
- Optional reserved character setting so the user can retain control of a chosen character's voluntary actions, dialogue, thoughts and decisions.
- Stronger literary prose instructions for coherent scene blocking, distinct voices, physical consequences, emotional realism, pacing, and appropriate mature dark-fantasy subject matter within applicable provider/platform rules.
- Creative freedom to introduce plausible new abilities, relationships, locations, factions, events and supernatural developments without contradicting established canon.
- Direction-neutral character evolution: characters may become more feral, cruel, guarded, loving, compassionate, powerful, regressive, conflicted, etc., according to actual experiences rather than a predetermined redemption arc.
- Persistent development ledger for earned character changes, relationship developments, emerging canon and unresolved threads. The AI returns a structured update block which the client stores separately from visible prose.
- Character profiles now include a living development field; the original history, personality and established abilities remain distinct.
- World Bible includes a visible living-story ledger.

IMAGE FEATURES
- Story page and Image Studio each have independent provider selectors: Qwen only, Cloudflare only, or automatic Qwen-then-Cloudflare fallback.
- Choosing Qwen or Cloudflare directly bypasses the other provider. Automatic mode preserves the previous fallback behaviour.
- Current-scene illustration detects character names (including first-name mentions), includes all detected participants, and presents a manual cast checklist containing every character.
- The image prompt explicitly instructs the model to depict only the selected cast and not collapse a multi-character scene into a solo portrait.
- Reference images are collected in selected-character order. Qwen still receives one reference image; Cloudflare can receive up to four.

NAVIGATION
- A persistent three-dot quick-navigation control opens Story, Characters, World Bible and Image Studio from anywhere without scrolling to the top.

DATA AND COMPATIBILITY
- Existing localStorage story data is migrated in place with defaults for the new settings and ledgers.
- Existing IndexedDB image references, saved images and saved prompts are retained; this upgrade does not clear them.
- server.js and package.json are intentionally unchanged. No new Render environment variables are required.
- The app remains device-local for story/profile/image archive storage as before; use the same browser/device to access that local data.

IMAGE PROVIDER NOTES
- Qwen Image 2.1 is still the primary option in automatic mode; Hugging Face ZeroGPU quota/queue limits still apply.
- Cloudflare FLUX.2 Klein 4B is the existing independent fallback/provider; Cloudflare account limits and model capabilities still apply.
- Qwen accepts one reference image in the current integration. Cloudflare supports up to four references through the existing endpoint.

DEPLOYMENT
1. Download and extract this ZIP.
2. Replace the repository files with the matching files from this package, preserving the folder structure.
3. Commit the changes to GitHub and allow Render to deploy.
4. Check Settings > Connection, then test Story mode, Narrator mode, image-provider selection and scene illustration.

Do not remove or rename existing Render environment variables. This package has not been deployed automatically; it is a replacement source package for the user to upload.
