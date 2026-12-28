ZOYA STORY STUDIO — V4.4 CREATIVE AUTHOR UPGRADE

BASE
Built on the actual v4.3 project archive. This update changes the prose-model instruction architecture only. It preserves the existing app UI, POV controls, user-direction handling, story continuation, character/world-bible storage, state ledger, OpenRouter-compatible chat endpoint, Render environment configuration, Qwen/Hugging Face image generation, and Cloudflare image generation.

WHAT CHANGED
- Added a high-priority global authorial standard: the prose model must write as a skilled adult fantasy novelist, producing complete scenes rather than summaries or commentary.
- Added an explicit character-integrity rule: preserve established distinctive, difficult, dark, sensual, ruthless, eccentric or otherwise unconventional traits. Do not flatten characters into generic, harmless, prudish or morally conventional versions.
- Strengthened the mature-fiction direction for requested dark violence, gore, injury, death, cruelty, trauma and psychological horror: do not automatically euphemise or cut away, while matching intensity to the scene.
- Strengthened adult sexuality and intimacy guidance: retain adult characters' individual sexual temperaments and avoid automatic coyness or fade-to-black where detail is permitted; preserve consent and agency.
- Reinforced prose craft: sensory precision, distinctive dialogue, pacing, subtext, psychological realism, physical coherence and lasting consequences.
- Kept all established faction canon, character-specific canon, POV boundaries, user-direction separation, reserved-character agency and continuity instructions from v4.3.

MODEL CONFIGURATION
This release does not change AI_MODEL or any provider credentials. The model remains whatever is currently configured in the existing Render environment. No model availability, free-tier access or content-policy behaviour is guaranteed by prompt changes. The new instructions guide the model within its actual capabilities and applicable provider rules.

DEPLOYMENT
1. Back up the currently deployed project and keep the existing Render environment variables.
2. Deploy the contents of this archive using the same deployment method as the current version.
3. Do not replace AI_BASE_URL, AI_API_KEY, AI_MODEL, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN as part of this update.
4. Existing browser-local stories and character profiles should remain available when using the same browser origin and storage. Do not clear site data.

POST-DEPLOYMENT TESTS
1. Test a Zoya first-person scene and confirm her inner voice reflects her established psychology rather than generic polished narration.
2. Test a second character with a distinctly different personality and confirm their voice and behaviour remain individual.
3. Test a dark battle direction and evaluate whether the model depicts the requested violence and consequences without unnecessary sanitisation.
4. Test a mature consensual adult intimacy direction and confirm character-specific temperament, agency and continuity.
5. Test Narrator mode, character first/third-person modes, reserved-character agency, and Continue.
6. Confirm story history, character profiles, World Bible, image gallery, Qwen generation and Cloudflare generation remain intact.

IMPORTANT
A prompt cannot override the selected model's inherent limitations, provider-side filters, context limits or rate limits. If the model still produces bland prose or refuses permitted material, that is a model/provider limitation to assess separately; do not weaken canon or remove character safeguards to compensate.
