# NOVA AI

A responsive AI chat website built with React, Vite, Node.js, and Express. The backend calls Gemini; the API key is never placed in frontend code.

## Requirements
- Node.js 18+
- A Gemini API key

## Run locally
1. Install dependencies: `npm install`
2. Create `.env` from `.env.example` and set `GEMINI_API_KEY`
3. Start development: `npm run dev`
4. Open the Vite URL shown in the terminal.

## Production
- Build frontend: `npm run build`
- Start server: `npm start`
- Set `GEMINI_API_KEY` and `PORT` in your hosting provider's environment variables.
- The Express server serves the built `dist` folder.

## Security
Never commit `.env` or expose the Gemini key in browser code. If a key was previously shared publicly or pasted into a chat, revoke it and create a new one.
