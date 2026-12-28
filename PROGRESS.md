# Paper Decoder — Progress

## Completed before Part 1
- React + Vite + plain CSS app scaffolded with ESLint 9 and Vercel config (`vercel.json`).
- Serverless Gemini endpoint (`api/decode.js`) using `@google/genai`, `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), strict JSON schema, prompt-injection defense, privacy rules, and error mapping.
- Light white-paper theme with deep blue text, `Noto Sans Malayalam` + `Atkinson Hyperlegible`, no gradients/glass, and highlighter yellow reserved strictly for Last date and Amount.
- English / Malayalam language toggle and Result card (`What this is`, `What you should do`, `Last date`, `Amount`, `Short explanation`).

## Part 1: Upload and Photo Handling (Completed)
Scope respected: `api/decode.js`, AI request logic, and the Result card were **not** modified.

### Gaps found and fixed
- **Home screen (`src/components/UploadScreen.jsx`):** Replaced the single button with primary **Take photo** (`capture="environment"` rear camera input) and secondary **Choose from gallery**, added desktop drag-and-drop with active border indicator and single-file guard, and added three short tips (**Flat paper**, **Good light**, **Whole page visible**).
- **Validation & processing (`src/utils/image.js`):**
  - Strictly accepts **JPEG, PNG, and WebP** (with extension fallback if MIME type is blank).
  - Detects **HEIC/HEIF** by MIME type or extension and shows clear fix instructions (iPhone Settings → Camera → Formats → Most Compatible, or screenshot/convert to JPEG).
  - Rejects files over **10 MB** (`FILE_TOO_LARGE`) and images under **600px** on the longest side (`IMAGE_TOO_SMALL`).
  - Enforces **one image at a time** (rejects multi-file selection or drop with `MULTIPLE_FILES`).
  - Respects EXIF orientation (`createImageBitmap` with `imageOrientation: 'from-image'`, plus `HTMLImageElement` fallback).
  - Applies user **rotation** (`0°/90°/180°/270°`) from the in-memory original file (no repeated JPEG degradation), resizes longest side to max **1600px**, fills transparent backgrounds white, and exports JPEG at quality **0.85**.
  - Runs client-side brightness (darkness) and Laplacian variance (blur) checks to surface non-blocking warnings.
  - Returns a JPEG `Blob` + revocable `URL.createObjectURL(blob)` preview URL (plus base64 for the existing API request).
- **Preview (`src/components/Preview.jsx`):** Large aspect-ratio-preserving preview with non-blocking dark/blurry warning banner (no yellow outside Last date and Amount), **Explain this paper**, **Rotate**, and **Retake**.
- **Lifecycle & double-submit protection (`src/App.jsx`):**
  - Revokes object URLs on rotate, replace, reset, error cleanup, and unmount; keeps images in memory only.
  - Disables send/rotate/retake buttons while sending (`isSending`) and blocks rapid double-taps synchronously with `sendingRef`.
- **Responsive & accessibility (`src/index.css`, `src/i18n/strings.js`):**
  - All buttons are at least `50px` high (`>= 48px`), visible `:focus-visible` outlines, works cleanly from `360px` width (tips stack below `440px`, Rotate/Retake stack below `375px`, drop hint hidden on touch devices).
  - English and Malayalam strings updated for all new controls, tips, warnings, and errors.

### Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run build` — passed (`dist/assets/index-BF4aWtgE.css` 8.99 kB, `dist/assets/index-ag_BJsmD.js` 252.54 kB).
- `validateImageFile` Node unit checks — 9/9 passed (`JPEG 1MB`, `PNG 2MB`, `WebP 500KB`, blank MIME `.jpg`, HEIC MIME, HEIF ext, PDF, GIF, 11 MB JPEG).
- Not yet tested in a real browser/phone camera (canvas decode/rotate/EXIF, blur/darkness warnings, and `capture="environment"` behavior should be checked on a physical phone).

## Fix: `vercel dev` Missing `GEMINI_API_KEY` (Completed)
- **Root cause:** `.env.local` was inside `src/i18n/.env.local` instead of the project root next to `package.json`. `vercel dev` only loads `.env.local` from the project root.
- **Checks performed (without printing any secret values):**
  - Confirmed no `.env.local`, `.env`, or `.env.local.txt` existed in the project root.
  - Confirmed `src/i18n/.env.local` contained exact variable names `GEMINI_API_KEY` (line 1, non-empty) and `GEMINI_MODEL` (line 2, non-empty).
  - Confirmed `api/decode.js` reads `process.env.GEMINI_API_KEY` (line 228) and `process.env.GEMINI_MODEL` (line 283) directly.
  - Confirmed no `GEMINI` or `VITE_` references exist anywhere in `src/`.
  - Confirmed `.gitignore` includes `.env*`.
- **Fix:** Moved `src/i18n/.env.local` to the project root (`.env.local`).
- **Next user step:** Stop and restart `vercel dev` so it loads the root `.env.local` file.
- **Verification:** `npm run lint` and `npm run build` both passed.
