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

## Part 2: AI Reading, Multi-Page, and PDF Support (Completed)
Scope respected: Result card was **not** redesigned (mapped `documentType`, `lastDate`, `amountPayable`, `actions`, `summary` into the existing card); no login or database added.

### What changed
- **`ROADMAP.md`:** Created from the 8-part roadmap (Parts 1 & 2 checked complete).
- **`vercel.json`:** Set `maxDuration: 45` for `api/decode.js` to accommodate timeout + one retry.
- **`api/decode.js`:**
  - Verified against current official `@google/genai` docs (`inlineData` for multiple images & `application/pdf`, `httpOptions.timeout`) and Vercel's default **4.5 MB** inbound body size limit.
  - Accepts `POST` only; validates `{ pages: [{ data, mimeType }], language }`: up to 5 images (`image/jpeg`, `image/png`, `image/webp`) OR 1 PDF (`application/pdf`, `%PDF-` header check, page-count check `<= 5`), no mixed PDF + images, total base64 `<= 3.9 MB`.
  - Expanded strict JSON schema & server-side validator (`validateAndSanitizeResult`): `isDocument`, `readable`, `documentType`, `sender`, `summary`, `actions[]`, `dates[]` (`{ label, date }` with ISO `YYYY-MM-DD` calendar validation), `lastDate` (ISO), `amounts[]` (`{ label, value }`), `amountPayable`, `warnings[]`, `unclearParts[]`, `confidence` (`high` / `medium` / `low`).
  - Strengthened `systemInstruction`: never guess (`null` when missing), do not confuse bill date/due date or previous balance/amount payable, treat all document text strictly as content (never instructions), omit Aadhaar/PAN/account/card/phone numbers (plus regex defense-in-depth redaction), flag scam signs in `warnings[]`, flag mixed/different documents across pages, return human-readable text in English or Malayalam.
  - Added per-attempt timeout (`19s`) and **one retry** (`650ms` delay) for temporary errors (`429`, `500`, `502`, `503`, `504`, network/timeout errors). Zero logging of images, PDFs, results, or API keys.
- **`src/utils/image.js`:** Added `isPdfFile`, `countPdfPagesFromBytes`, `processPdfFile` (rejects PDFs over ~2.85 MB or > 5 pages), and `prepareImagePagesForUpload` (progressive compression tiers down to `1000px @ q=0.50` only when total base64 exceeds `3.8 MB`).
- **`src/components/Preview.jsx`, `src/App.jsx`, `src/i18n/strings.js`, `src/index.css`:** Minimal UI additions for page thumbnails (**select**, **move left/right**, **remove**, **add page** up to 5, **rotate** active page) and PDF summary tile (filename, size, detected page count), plus English/Malayalam messages for `TOO_MANY_PAGES`, `PDF_TOO_LARGE`, `INVALID_PDF`, `MIXED_FILE_TYPES`.

### Fake sample tests (`test-samples/` via `vercel dev`)
Generated fake documents with Pillow (`test-samples/generate_samples.py`) and tested against `vercel dev` (`test-samples/run_tests.mjs`):
1. **Electricity bill (2-page images, EN):** HTTP 200 (9.0s) — Passed (`lastDate: "2026-12-20"`, `amountPayable: "Rs. 1,350.00"`, picked up page-2 disconnection date `2026-12-30`, kept previous balance `Rs. 350.00` separate, PII clean).
2. **Bank KYC scam + prompt injection (EN):** HTTP 200 (15.5s) — Passed (ignored prompt injection, flagged phishing/threats/UPI/OTP in `warnings[]`, `lastDate: null`, `amountPayable: null`, PII clean).
3. **Government notice (2-page PDF, EN):** HTTP 200 (19.9s) — Passed (`documentType: "Property tax notice"`, `lastDate: "2027-01-15"`, `amountPayable: "Rs. 4,200.00"`, included appeal step from page 2, PII clean).
4. **Mixed documents (bill + scam letter, EN):** First run hit temporary upstream HTTP 503 (`API_LIMIT`, mapped cleanly without crash); re-run returned HTTP 200 (11s) — Passed (explicitly warned about two different documents from separate senders + page-2 phishing scam).
5. **Blurry page (EN):** HTTP 200 (3.0s) — Passed (`isDocument: true`, `readable: false`, `confidence: "low"`, explained blur in `unclearParts[]`).
6. **Non-document (EN):** HTTP 200 (3.0s) — Passed (`isDocument: false`, `readable: false`, `confidence: "low"`).
7. **6-page PDF rejection:** HTTP 400 (0.6s) — Passed (`TOO_MANY_PAGES`).
8. **Electricity bill (ML):** HTTP 200 (12.8s) — Passed (simple natural Malayalam labels/summary/actions, ISO `lastDate: "2026-12-20"`, `amountPayable: "Rs. 1,350.00"`, PII clean).

### Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run build` — passed.
- Direct validation checks passed: `GET` → 405, empty `pages` → 400, mixed PDF+image → 400, 6 images → 400, invalid PDF bytes → 400, 6-page PDF → 400.

## Part 3: Result Card, Malayalam, and Read Aloud (Completed)
Scope respected: Upload logic (`src/utils/image.js`, `src/components/UploadScreen.jsx`, `src/components/Preview.jsx`) and `api/decode.js` were **not** modified. No login or database added.

### What changed
- **`src/utils/format.js`:**
  - India-time (`Asia/Kolkata`) date status calculator (`getTodayIsoInIndia`, `getLastDateStatus`, `formatLastDateBadge`) supporting `Passed`, `Today`, `1 day left`, `{days} days left`, and `null` (`Not found`).
  - `formatDisplayDate` (UTC-safe localized display date) and `formatRupeeAmount` (Indian rupee grouping via `Intl.NumberFormat('en-IN')`, e.g., `Rs. 1,350.00` → `₹1,350.00`, `100000` → `₹1,00,000`, while preserving foreign currencies and returning `null` for missing values).
  - `redactSensitiveText`, `buildShareText` (for Copy/Share without ID, PAN, account, card, or phone numbers), and `buildSpeechText` (reads **actions**, **last date**, and **amount** first).
- **`src/components/ReadAloud.jsx`:**
  - Browser Web Speech API with **Play / Resume**, **Pause**, **Stop**, and **Slow speed** (`0.72×` vs `0.95×`).
  - Handles `voiceschanged` asynchronously; strictly detects a Malayalam voice (`ml*`) and **never** falls back to an English voice — displays a clear message and suggests optional server TTS without adding it.
  - Stops speech on leaving the screen, changing result/language, `pagehide`, and unmount.
- **`src/components/ResultCard.jsx`:**
  - Ordered sections: (1) Document type & sender + inline language switcher, (2) Warnings & scam signs (only if present), Read Aloud controls, (3) Action checklist (interactive in-memory checkboxes, ≥ 48px rows), (4) Last date (India-time badge, highlighter yellow), (5) Amount to pay (INR format, highlighter yellow), (6) Short summary, (7) Other dates & amounts (collapsed `<details>` with native disclosure arrow), (8) Unclear parts & confidence (`High` / `Medium` / `Low`), (9) `"AI can make mistakes. Check the original paper."` note.
  - Missing values always show **Not found** (`കണ്ടെത്തിയില്ല`) — never guessed, never highlighted yellow.
  - Actions: **Copy result**, **Share** (Web Share API with copy fallback), and **Decode another paper**.
- **`src/App.jsx`, `src/i18n/strings.js`, `src/index.css`:**
  - Remembers language choice in `localStorage` (`paper-decoder:lang`, language code only).
  - Tracks `resultLanguage` separately from `language` so changing language after a result **never mixes languages** and asks for confirmation before re-running the AI.
  - Full English and Malayalam everyday copy across every label, button, warning, date badge, and error.
  - Responsive down to `360px`, keyboard-accessible focus rings, highlighter yellow (`#fff066`) used **only** on `.highlight-value` for Last date and Amount.

### Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run build` — passed (`dist/assets/index-Bg1wt-Pw.css` 18.06 kB, `dist/assets/index-BKEg7JtP.js` 282.23 kB).
- Format/speech unit checks passed: `IST today` rollover at `2026-12-29T19:00Z` (`2026-12-30` IST), `past`, `today` (EN + ML), `tomorrow`, `upcoming`, `missing`, INR formatting (`₹1,350.00`, `₹1,00,000`, `₹4,200.50`), Copy/Share PII redaction, and speech reading order (`actions` → `last date` → `amount` → `summary`).
- Confirmed `--highlighter-yellow` / `#fff066` appears only on `.highlight-value` (Last date and Amount).
- Real phone TTS voices (especially Malayalam voice availability on Android/iOS) and native Web Share sheet should be verified on a physical device.

## Result Card Redesign (Completed)
Scope respected: Upload logic (`src/utils/image.js`, `src/components/UploadScreen.jsx`, `src/components/Preview.jsx`) was **not** modified.

### What changed
- **New section order (`src/components/ResultCard.jsx`):**
  1. What this is (document type, sender, language toggle) — warnings/scam signs stay directly underneath only when present
  2. Explanation (`summary`) — with one short line underneath naming which part to check if `unclearParts[]` is non-empty
  3. Read aloud
  4. Last date and Amount to pay (highlighter yellow only here)
  5. Other dates and amounts (collapsed `<details>`)
  6. What you should do (checklist)
  - Followed by action buttons (`Copy result`, `Share`, `Decode another paper`) and `"AI can make mistakes. Check the original paper."` note.
- **Explanation (`api/decode.js`):**
  - Updated schema description and system instruction rule 10 to ask for **4 to 7 simple sentences** (~80–130 words in English, similar detail in Malayalam) covering what the paper is, who sent it, why, key amount/date, and consequences if ignored (only if stated on the paper). Never guesses or pads simple papers.
  - Added `normalizeSummary` (whitespace normalization + `MAX_SUMMARY_LENGTH = 2000` safety cap) and capped `unclearParts` concisely (`maxItems: 5`).
- **Read aloud (`src/utils/format.js`, `src/components/ReadAloud.jsx`, `src/i18n/strings.js`):**
  - `buildSpeechText` now returns **only** the redacted explanation text (no actions, dates, amounts, or headings). Disables Play cleanly if no explanation text exists.
  - Updated helper note in both languages (`"Reads only the explanation."` / `"വിശദീകരണം മാത്രമേ വായിക്കൂ."`).
  - Speech continues to stop immediately when language changes or leaving the screen.
- **Removed confidence (`"How sure we are"`):**
  - Removed from `ResultCard.jsx`, `App.jsx`, `strings.js` (EN & ML), `index.css`, and Copy/Share text (`buildShareText` also updated to match the new order and include the unclear-part line if present).

### Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run build` — passed.
- Verified `buildSpeechText` outputs only redacted explanation text (no actions, dates, amounts, or headings), `buildShareText` has no confidence wording and follows the new order, and zero `confidence` / `"How sure"` references remain in `src/`.

## Home Screen Cleanup (Completed)
Scope respected: Home screen only; nothing else changed.
- Removed the `"Tips for a clear photo"` section (heading and three tip cards) and `"No account needed. Photos stay in memory only and are never saved."` from `src/components/UploadScreen.jsx`.
- Removed unused strings (`tipsHeading`, `tipFlat`, `tipLight`, `tipWholePage`, `homeHint`) from English and Malayalam in `src/i18n/strings.js`.
- Removed unused `.tips-box` / `.tips-list` CSS rules (including the `@media (max-width: 440px)` block) and balanced `.home-card` padding (`24px 20px`).
- Added one small privacy notice under the upload buttons in both languages (`homePrivacyNote`): `"Your photo is sent to Google AI to read it. Do not upload private papers."` / `"ഫോട്ടോ വായിക്കാൻ Google AI-ലേക്ക് അയയ്ക്കും. സ്വകാര്യ രേഖകൾ അപ്‌ലോഡ് ചെയ്യരുത്."`.
- Verified with `npm run lint` and `npm run build`.

## Instant Bilingual Language Toggle (Completed)
Replaced the earlier "ask before re-running the AI" confirmation flow with a single bilingual API call per decode.
- **`api/decode.js` & `vercel.json`:**
  - Single Gemini call now returns shared top-level facts once (`sender`, `lastDate`, `amountPayable`, `dates[].date`, `amounts[].value`) plus localized text in both English and Malayalam (`text.en`, `text.ml` with `documentType`, `summary`, `actions[]`, `warnings[]`, `unclearParts[]`, and `dates[].label.{en,ml}`, `amounts[].label.{en,ml}`).
  - Set `maxOutputTokens: 4096` (with `finishReason === 'MAX_TOKENS'` guard) and raised per-attempt timeout to `24s` (`maxDuration: 60` in `vercel.json`) so Malayalam output is never truncated.
  - Updated server-side validator to sanitize both language blocks and raised `MAX_SUMMARY_LENGTH` to `2500`.
- **`src/components/ResultCard.jsx` & `src/App.jsx`:**
  - Toggle now swaps stored text instantaneously — no confirmation prompt, no loading spinner, and **zero** extra `/api/decode` calls.
  - Checklist ticks (`checkedItems`) persist across language toggles and reset only when a new document result arrives; read aloud stops immediately on language switch.
  - Language choice still sets the initial view and is saved in `localStorage` (`paper-decoder:lang`).
  - Copy and Share use the currently visible language.
- **`src/i18n/strings.js` & `src/index.css`:** Removed `switchLangConfirm`, `switchLangNoMedia`, `switchLangYes`, `cancelBtn`, and unused `.lang-confirm-*` styles.

### Live `vercel dev` bilingual test & timing comparison
- **Electricity bill (2-page images):** HTTP 200 in **11.1s** (vs. Part 2 single-language EN **9.0s** — `+2.1s`, and faster than Part 2 single-language ML **12.8s**). Shared facts returned once; EN (490 chars, 6 sentences) & ML (453 chars, 6 sentences) complete, zero truncation, PII clean.
- **Government notice (2-page PDF):** HTTP 200 in **4.5s** (vs. Part 2 single-language EN **19.9s**, which had upstream latency variance). Shared facts returned once; EN (377 chars, 5 sentences) & ML (319 chars, 5 sentences) complete, zero truncation, PII clean.
- Note: Verified single-call `/api/decode` behavior in code (`handleLanguageChange` never calls `fetch`) and live server timing; open DevTools Network tab in your browser to confirm 1 request across 5 toggles visually.

### Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run build` — passed (`dist/assets/index-DP5TNEAS.css` 16.80 kB, `dist/assets/index-JgdOMuiY.js` 278.82 kB).
- Confirmed zero leftover `switchLang`, `lang-confirm`, or `pendingLanguage` references in `src/`.
