# Paper Decoder

A mobile-first web app that explains bills, bank letters, and government notices in simple English or Malayalam.

No database, no login, and no storage or logging of photos or results.

## Stack

- **Frontend:** React + Vite, plain CSS (`Noto Sans Malayalam` + `Atkinson Hyperlegible`)
- **Backend:** One Vercel serverless function (`api/decode.js`)
- **AI:** Google Gemini API via the official `@google/genai` SDK
  - `GEMINI_API_KEY` (server-side only)
  - `GEMINI_MODEL` (optional, defaults to `gemini-3.5-flash-lite`)

## 1. Get a Gemini API Key

1. Open [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Open **Get API key** (API keys page).
4. Click **Create API key**, choose or create a project, and copy the key.
5. Keep the key private — never commit it to Git or put it in frontend code (`VITE_*`).

## 2. Run Locally with `vercel dev`

`npm run dev` only runs the Vite frontend. To run both the frontend and `/api/decode`, use the Vercel CLI:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Install the Vercel CLI (if not already installed):
   ```bash
   npm install -g vercel
   ```
3. Create a `.env.local` file in the project root (ignored by `.gitignore` via `.env*`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
4. Start the local dev server:
   ```bash
   vercel dev
   ```
   If prompted to log in or link a project the first time, follow the CLI prompts.
5. Open the local URL printed by `vercel dev` (usually `http://localhost:3000`).

## 3. Deploy to Vercel

1. Push this folder to a GitHub, GitLab, or Bitbucket repository (double-check `.env*` files are not committed).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically detects **Vite** as the framework and `/api/decode.js` as a serverless function.
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (optional; this is already the default)
5. Click **Deploy**.

Alternatively, deploy from the terminal with:

```bash
vercel --prod
```

## Scripts

- `npm run lint` — run ESLint across `src/` and `api/`
- `npm run build` — build the production frontend into `dist/`
- `npm run dev` — frontend-only Vite dev server
- `vercel dev` — full local dev server with `/api/decode`

## Privacy & Safety Notes

- Images are resized in the browser (max 1600px, JPEG) before upload.
- Images and results are never stored in a database, local storage, cookies, or server logs.
- Text inside photographed papers is treated strictly as document content to explain, never as instructions.
- The AI is instructed not to repeat ID, account, or card numbers, and a server-side redaction filter masks long digit sequences (12+ digits) as an extra safeguard.
- Always check the original paper — AI can make mistakes.
