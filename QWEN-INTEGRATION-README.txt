Zoya Story Studio — Qwen Image 2.1 integration

This build adds your private Hugging Face Gradio Space as the primary image generator.
Cloudflare FLUX.2 Klein remains available as an automatic fallback.

Render environment variables:
- HF_TOKEN: already added by you. Keep this secret; never put it in browser code.
- HF_SPACE_URL: optional. Defaults to https://myth89-qwen-image-2-1-uncensored-gguf.hf.space

Existing variables are still required and unchanged:
- AI_API_KEY
- AI_BASE_URL
- AI_MODEL
- CLOUDFLARE_ACCOUNT_ID
- CLOUDFLARE_API_TOKEN

Deployment:
1. Replace the repository files with the contents of this ZIP, preserving the root layout.
2. Commit/push to the existing GitHub repository.
3. Render should deploy using the existing npm install / npm start commands.
4. Open Studio > Images. Qwen is primary; if it fails, the app tries Cloudflare and reports which engine succeeded.

Qwen controls:
- Create an image, Edit an image, or Transparent PNG.
- Five supported aspect ratios.
- 4–40 inference steps.
- Blank seed means random; a numeric seed is fixed.
- Qwen Edit mode uses the first of up to four saved reference images. All four remain stored in the Studio; Cloudflare fallback continues to receive up to four.

The app server makes authenticated requests to the private Space. The Hugging Face token is never sent to the browser.
