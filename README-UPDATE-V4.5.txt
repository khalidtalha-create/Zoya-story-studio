ZOYA STORY STUDIO — VERSION 4.5

Writing-model optimisation for the fixed OpenRouter model configured in Render.

WHAT CHANGED
- The Storyteller now receives full character profiles for the selected POV, any character present or mentioned in the latest scene, and any character reserved by the user.
- Other established characters remain in a compact identity-and-role roster, so their existence and basic identity are retained without repeatedly sending every full profile on every turn.
- The persistent development ledger is trimmed to the most recent entries in each category, reducing prompt noise while preserving recent changes and unresolved threads.
- Existing authorial standards, mature dark-fantasy direction, POV rules, faction alignment, user-agency rules, World Bible, story-state updates, and continuity instructions are retained.

UNCHANGED
- OpenRouter-compatible API configuration and Render environment variables.
- Cloudflare image generation and Hugging Face Qwen image integration.
- Browser/local IndexedDB story data and existing story controls.
- Existing generation temperature (0.85); no provider-specific unsupported parameters have been added.

DEPLOYMENT
Upload this ZIP to the same Render-connected repository/workflow you use for the current app, then deploy. Do not change AI_BASE_URL or AI_API_KEY. Keep AI_MODEL set to meta/muse-ember-1.1:free.

This update does not change existing browser data. Keep your current archive as a rollback copy.
