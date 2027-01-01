Zoya Story Studio v4.17 — ModelScope diagnostics

- Fixes ModelScope error parsing for response bodies that use an `errors` object or array, instead of only `message` / `error.message`.
- Rejected generation requests now return the upstream HTTP status and a useful error message in the app.
- Render logs now record ModelScope request rejection, task polling failure, generation failure, missing output URL, and image-download failure.
- Logs never include the Authorization header or ModelScope access token.
- Qwen, Cloudflare, Z-Image Turbo provider selection, story data, character references, and the v4.16 pinned/collapsible image selector are retained.

Deployment:
- Replace the existing project with this complete ZIP and redeploy on Render.
- Keep all existing environment variables. Retain MODELSCOPE_API_TOKEN exactly as currently configured.
- Do not clear browser storage; stories and reference data remain in browser storage.
- After deployment, retry one Z-Image Turbo generation. If it fails, the app should now show the actual ModelScope HTTP status/reason and Render Logs should contain a corresponding diagnostic entry.
