Zoya Story Studio — Qwen Image 2.1 integration

This build retains your private Hugging Face Gradio Space as the primary image generator.
Cloudflare FLUX.2 Klein remains the automatic fallback.

Render environment variables (keep existing values):
- HF_TOKEN: your existing private Hugging Face read token. Keep it secret.
- HF_SPACE_URL: optional. Defaults to https://myth89-qwen-image-2-1-uncensored-gguf.hf.space
- AI_API_KEY, AI_BASE_URL, AI_MODEL
- CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN (if using Cloudflare fallback)

Character image support:
- Every character has an independent image master appearance and reference collection.
- Up to four reference images can be saved per character.
- Multi-character prompts combine the selected character identities without merging their features.
- Qwen accepts one reference input from the current Space integration. The app now builds a labelled reference sheet containing up to four selected character references, and maps each panel to its character by name in the prompt.
- Reference-guided Create requests are sent through Qwen's image-reference/edit path with instructions to create the requested new scene rather than reproduce the reference sheet.
- If Qwen fails, Cloudflare fallback receives up to four separate references, each explicitly mapped to its character name.

Qwen controls:
- Create an image, Edit an image, or Transparent PNG.
- Five supported aspect ratios.
- 4–40 inference steps.
- Blank seed means random; a numeric seed is fixed.

The app server makes authenticated requests to the private Space. The Hugging Face token is never sent to browser code. No new Render environment variables are required for this upgrade.
