
# LifeEcho - AI Legacy Journal

A private, offline-first journaling tool that uses AI to reflect on life entries and extract wisdom for your future self.

## Features
- **Privacy First**: All journal entries are stored in your browser's `localStorage`. No data is sent to a server except the current entry for AI reflection.
- **AI Reflections**: Uses Gemini API to summarize entries, extract life lessons, and provide perspective.
- **PWA Support**: Installable on mobile and desktop for a native-like experience.
- **Offline Capable**: Works without an internet connection (AI features require connectivity).
- **Dark/Light Mode**: Respects system preferences and includes a toggle.

## Setup
This project is built using modern ESM and doesn't require a complex build step. 

1. Clone the repository.
2. Serve the directory using any static web server (e.g., `npx serve .`).
3. Ensure `process.env.API_KEY` is configured in your hosting environment for AI features to work.

## License
MIT
