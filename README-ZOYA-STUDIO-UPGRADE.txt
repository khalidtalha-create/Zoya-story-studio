ZOYA STORY STUDIO — CHARACTER / WORLD / STORY POV UPGRADE

This ZIP is a complete replacement for the latest Qwen-integrated Studio.
It retains the existing server-side Qwen Image 2.1 integration, HF_TOKEN use,
Cloudflare FLUX.2 fallback and existing AI chat endpoint.

FILES TO REPLACE IN THE GITHUB REPOSITORY
1. server.js                         (root)
2. package.json                      (root)
3. public/index.html                 (public folder)
4. public/app.js                     (public folder)
5. public/styles.css                 (public folder)

No new environment variables are required. Keep the existing Render variables:
AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, and Cloudflare variables if configured.
HF_SPACE_URL remains optional and keeps its existing default.

WHAT THIS UPGRADE ADDS
- Eight established cast profiles are preloaded (Zoya, Geji, Zul, Azmier, Zahra, Tormund, Liora and Zeki); additional characters can be added.
- Structured character profiles: identity/role, appearance, personality,
  relationships, speech style, goals/motivations, fears/vulnerabilities,
  abilities/limitations, personal history and image master appearance.
- Zoya is protected as the central protagonist and default POV.
- Story POV shortcuts for every character, with a Return to Zoya control.
- Individual image identity descriptions and separate reference collections
  for each character (up to four references per character).
- Multi-character image composition and saved image archive.
- World Bible split into nine editable sections.
- Canon and continuity instructions supplied to the Storyteller.
- Type AUTO and Send for one automatic story beat.
- Continue for one automatic beat; Auto mode for successive beats; Stop auto
  or send a manual instruction to interrupt the sequence.
- Existing browser story data is migrated rather than deliberately cleared.
  Existing unsorted World lore is preserved in the Legacy notes review area.
  Existing image references without a character assignment are treated as Zoya's.

IMAGE GENERATION NOTES
- Qwen remains the primary generator and receives the first reference image
  from the selected character(s), matching the current Space API integration.
- If Qwen fails, the existing Cloudflare fallback is attempted and can receive
  up to four resized references across the selected characters.
- The existing Qwen controls (mode, aspect ratio, steps and seed) remain.
- Do not remove or rename the existing Render environment variables.

DEPLOYMENT
Replace the five files above in GitHub and commit once. Render should then
redeploy from the connected repository. Do not delete the existing Render
service or change its environment variables.

After deployment, open the Studio on the same iPhone/browser profile that has
been used previously so its localStorage and IndexedDB story, character and
image data remain available. Do not clear Safari website data.

VALIDATION
JavaScript syntax checks passed for server.js and public/app.js. The existing
Qwen / Cloudflare endpoints have been retained. Live image generation and
provider connectivity should be confirmed in the deployed app after Render
finishes its deployment.
