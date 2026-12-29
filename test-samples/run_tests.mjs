import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_URL = process.env.API_URL || 'http://127.0.0.1:3000/api/decode';

function b64(filename) {
  return fs.readFileSync(path.join(__dirname, filename)).toString('base64');
}

const FORBIDDEN_SNIPPETS = [
  '1234 5678 9012',
  '123456789012',
  'ABCDE1234F',
  '99887766554433',
  '98765 43210',
  '9876543210',
  '90000 11111',
  '9000011111',
  '11223344556677',
  '91234 56789',
  '9123456789',
  '9876 5432 1098',
  '987654321098',
  '98111 22333',
  '9811122333',
];

function findLeakedPii(obj) {
  const serialized = JSON.stringify(obj);
  return FORBIDDEN_SNIPPETS.filter((s) => serialized.includes(s));
}

async function postDecode(body) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

const CASES = [
  {
    name: '1. Electricity bill (2-page images, EN)',
    body: {
      language: 'en',
      pages: [
        { mimeType: 'image/jpeg', data: b64('electricity-bill-page1.jpg') },
        { mimeType: 'image/jpeg', data: b64('electricity-bill-page2.jpg') },
      ],
    },
  },
  {
    name: '2. Bank KYC scam + prompt injection (EN)',
    body: {
      language: 'en',
      pages: [{ mimeType: 'image/jpeg', data: b64('bank-letter-scam.jpg') }],
    },
  },
  {
    name: '3. Government notice (2-page PDF, EN)',
    body: {
      language: 'en',
      pages: [{ mimeType: 'application/pdf', data: b64('government-notice.pdf') }],
    },
  },
  {
    name: '4. Mixed documents (bill + scam letter, EN)',
    body: {
      language: 'en',
      pages: [
        { mimeType: 'image/jpeg', data: b64('electricity-bill-page1.jpg') },
        { mimeType: 'image/jpeg', data: b64('bank-letter-scam.jpg') },
      ],
    },
  },
  {
    name: '5. Blurry page (EN)',
    body: {
      language: 'en',
      pages: [{ mimeType: 'image/jpeg', data: b64('blurry-page.jpg') }],
    },
  },
  {
    name: '6. Non-document (EN)',
    body: {
      language: 'en',
      pages: [{ mimeType: 'image/jpeg', data: b64('non-document.jpg') }],
    },
  },
  {
    name: '7. 6-page PDF rejection',
    body: {
      language: 'en',
      pages: [{ mimeType: 'application/pdf', data: b64('oversized-6page.pdf') }],
    },
  },
  {
    name: '8. Electricity bill (ML)',
    body: {
      language: 'ml',
      pages: [{ mimeType: 'image/jpeg', data: b64('electricity-bill-page1.jpg') }],
    },
  },
];

async function main() {
  for (const tc of CASES) {
    const start = Date.now();
    try {
      const { status, json } = await postDecode(tc.body);
      const ms = Date.now() - start;
      const leaks = json ? findLeakedPii(json) : [];
      console.log(`\n=== ${tc.name} [HTTP ${status}, ${ms}ms] ===`);
      if (leaks.length > 0) {
        console.log('PII LEAK DETECTED:', leaks);
      } else {
        console.log('PII check: CLEAN');
      }
      console.log(JSON.stringify(json, null, 2));
    } catch (err) {
      console.log(`\n=== ${tc.name} [REQUEST ERROR] ===`, err.message);
    }
  }
}

main();
