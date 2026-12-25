# Zoya Story Studio

A private, mobile-first storytelling web app starter. It includes:
- iPhone-friendly chat interface
- Editable character profiles for Zoya, Geji and Zul
- Editable world lore
- Local browser persistence for the current story, cast and lore
- Server-side AI proxy so the API key is not stored in the browser
- OpenAI-compatible chat-completions integration

## Requirements
Node.js 18 or newer.

## Run locally
1. Copy `.env.example` to `.env`.
2. Fill in `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL` using details from an AI provider that supports an OpenAI-compatible chat-completions API.
3. Install dependencies: `npm install`
4. Start: `npm start`
5. Open `http://localhost:3000`.

## Important
- Never commit or share your `.env` file.
- The app stores story data in the browser's local storage on that device. Clearing browser data can erase it. Export/backup is not yet implemented.
- The app does not bundle an AI model or image generator. A provider account and API usage may cost money.
- Provider content policies apply. Check the provider's current terms and model capabilities before choosing it for mature fiction.
- This starter is not yet deployed to the internet. To use it on an iPhone from anywhere, deploy the Node app to a hosting service with HTTPS and set the environment variables in that host's private settings.
- Image generation, image-reference consistency, branching timelines, cloud sync and robust long-term memory are planned next steps, not included in this first build.
