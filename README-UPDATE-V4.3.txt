ZOYA STORY STUDIO — V4.3 UPGRADE

BASE AND PRESERVATION
This release is built directly on v4.2. It retains the existing OpenRouter-compatible chat endpoint, Render environment-variable configuration, Cloudflare image generation, Hugging Face/Qwen image generation, browser-local story data and character/world-bible storage. No API keys, tokens, account identifiers or existing deployment secrets are included in this archive.

PROSE MODEL RECOMMENDATION
Recommended first model to test: z-ai/glm-5.3-flash
OpenRouter model page: https://openrouter.ai/z-ai/glm-5.3-flash
OpenRouter currently lists a 1,048,576-token context window and standard pricing of $0.042 per million input tokens and $0.184 per million output tokens (provider prices can change). It is a cost-conscious Flash model and appears in OpenRouter's roleplay/creative-writing collection. This is a practical first test, not a guarantee that it will outperform every alternative for this particular story.

To switch the deployed app, open the existing Render web service, go to Environment, and change only AI_MODEL to: z-ai/glm-5.3-flash
Keep AI_BASE_URL, AI_API_KEY, HF_TOKEN, HF_SPACE_URL, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and all other existing settings unchanged. For OpenRouter, AI_BASE_URL should remain https://openrouter.ai/api/v1. Save and redeploy. The app reads AI_MODEL from the environment, so an existing Render value takes precedence over any code default.

WHAT CHANGED
- User-authored story input is now explicitly framed as a story direction, never character dialogue or inner monologue unless explicitly marked as dialogue.
- Prompt architecture directs the storyteller to expand the intended event into a coherent scene rather than repeat the instruction.
- Character POV and Narrator are separate modes. Character POV retains an individual First Person / Third Person setting. Narrator is always third person and has its own limited / omniscient / cinematic perspective selector.
- The Narrator shortcut sits below the character POV shortcuts.
- Continue sends an explicit instruction to advance the current scene one beat, preserving the selected perspective without requiring new user text.
- Responsive composer layout keeps Send visible and tappable on narrow screens.
- Current faction canon is reinforced as a non-negotiable prompt rule: Liora, Azmier, Zahra and Tormund fight for humanity/the living against Zul; Zahra is a lead commander; Zoya serves in Zul's army. Do not infer Zoya's ideology or consent from that service.

TEST AFTER DEPLOYMENT
1. Open Story and select a character POV. Switch First Person / Third Person and confirm the setting remains per-character.
2. Select Narrator. Confirm the character First/Third toggle disappears and Narrator perspective options are available.
3. Enter a direction such as “Have Zahra confront Zoya across the battlefield.” Confirm it becomes a developed scene, not dialogue attributed to the selected POV.
4. Tap Continue and confirm a new beat is appended in the same POV mode.
5. Test Send on a narrow mobile screen and open/close any overflow controls.
6. Confirm Draw current scene, Qwen and Cloudflare image generation still work.
7. Verify existing stories and character profiles are still present on the same browser/device.
