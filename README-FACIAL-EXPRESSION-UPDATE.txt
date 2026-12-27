Zoya Story Studio V4.1 — Facial Expression Scene Accuracy

This update builds on V4 and changes only the client-side image prompt construction in public/app.js.

Story scene illustrations and Image Studio prompts now include explicit per-character facial-expression direction. The image model is instructed to infer each selected character's expression from the actual scene events, dialogue, immediate circumstances, emotional state, relationships, injuries and physical condition. Characters should have distinct expressions rather than generic smiles, neutral fashion-model faces or identical emotions. The prompt distinguishes outwardly concealed emotion from underlying feeling when supported by the scene, and asks for nuanced, readable expressions without caricature.

No server.js, package.json, Qwen endpoint, Cloudflare endpoint, provider selection, credentials or Render environment variables are changed. Existing character profiles, story data, reference images and image archive remain untouched.

Validation performed: JavaScript syntax check and ZIP archive integrity check. Live image generation has not yet been tested with this update; actual expression fidelity remains dependent on the selected image model and prompt adherence.
