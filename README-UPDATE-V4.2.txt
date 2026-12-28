ZOYA STORY STUDIO — CONSOLIDATED UPDATE V4.2

This package is based on the verified v4.1 ZIP. It preserves server.js and package.json byte-for-byte, including the existing Hugging Face Qwen Image 2.1 integration, Cloudflare FLUX.2 Klein 4B integration, endpoints and Render environment-variable names. No new server variables or API credentials are required.

NEW IN V4.2
- Per-character First Person / Third Person toggle in Character POV mode. Each character's selection is stored separately and defaults to First Person.
- First Person now explicitly requires genuine interiority: private thoughts, instincts, emotions, motives, sensory perceptions, interpretations, impulses, contradictions and individual reasoning. It is not merely a pronoun conversion. Other characters' private thoughts remain hidden.
- Third Person character POV remains third-person limited to the selected character's perceptions, thoughts and knowledge.
- Dedicated Zoya POV rules align her internal dialogue with her feral speech and behaviour: instinctive, sensory, volatile and often fragmented when appropriate, while preserving intelligence, memory and tactical judgement.
- Structured gender, pronoun and species fields are added to character profiles and passed to the Storyteller and image prompts. Established character genders/pronouns are enforced consistently in narration, dialogue attribution, internal monologue and images.
- The six supporting character profiles are updated with the user-approved visual descriptions and established facts: Geji, Zul, Zahra, Tormund, Azmier and Liora. Zoya's existing profile and image appearance text are not rewritten; her female identity and under-28 visual age rule are applied as identity/scene constraints. Existing Zeki profile is preserved.
- Geji's wardrobe is deliberately unrestricted and scene-dependent, including short skirts, maid/handmaiden attire, aristocratic gowns, casual, private and combat clothing. Combat clothing should preserve mobility.
- Zul's profile explicitly excludes horns, scales and draconic anatomy.
- Zahra's and Liora's maternal avian traits and olive complexion, plus their paternal hair/eye inheritance, are encoded. Chronological and apparent ages are distinguished.
- Tormund's green eyes and appearance age 45 (chronological 48) are encoded. Azmier's Sea God abilities, blue blood, blue eyes, salt-and-pepper hair and age over 100,000 years are encoded.
- Draw Current Scene uses the latest assistant-authored scene as its primary source, applies a newer unprocessed user direction when present, and explicitly instructs the image model to depict the current physical participants, positions, actions, clothing, injuries, restraints, environment and individual emotional expressions—not characters merely mentioned or remembered. The cast checklist remains editable.
- Zoya must appear no older than 28 in generated images, and her permanent scars, white hair and cobalt eyes remain protected.

PRESERVATION AND MIGRATION
- Existing localStorage story, messages, profiles, World Bible, evolution ledger and provider choices are retained.
- Existing IndexedDB image references, saved images and saved prompts are retained.
- On load, missing/placeholder appearance descriptions for the six supporting characters are populated with the approved descriptions. Existing non-placeholder user-authored appearance text is preserved.
- Per-character POV mode settings are added without clearing previous data.
- Zoya remains the central protagonist and default POV.

IMAGE PROVIDERS
- Qwen Image 2.1 via the existing private Hugging Face Space. Qwen currently uses one reference image.
- Cloudflare FLUX.2 Klein 4B via the existing Cloudflare endpoint; the existing integration supports up to four references.
- Automatic mode retains Qwen-first / Cloudflare fallback. Explicit provider choices bypass the other provider.
- Prompt length remains constrained to the existing safe limits (Qwen 3,900 characters; Cloudflare 15,000 characters). Stored master appearance descriptions are not shortened to fit prompts.

DEPLOYMENT
1. Download and extract this ZIP on the iPhone.
2. Replace the repository files using the same folder structure.
3. Commit the changes to GitHub and let Render deploy.
4. Test the POV toggle, gender/pronoun consistency, character profile appearance fields, Draw Current Scene, and image generation.

IMPORTANT
This is a source-code package, not a live deployment. It has not been deployed or tested against the user's live Render service. Static JavaScript, archive, HTML-ID and migration checks are performed before delivery. Do not remove or rename any existing Render environment variables.
