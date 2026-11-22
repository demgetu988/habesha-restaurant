// backend: controllers/translateController.js
// Uses Google Cloud Translation (supports Amharic "am" and Afaan Oromoo "om").
// Needs GOOGLE_TRANSLATE_API_KEY in your .env and Node 18+ (global fetch).
import asyncHandler from 'express-async-handler';

const ETHIOPIC = /[\u1200-\u137F]/;
const API = 'https://translation.googleapis.com/language/translate/v2';

const callGoogle = async (text, target, source) => {
  const body = { q: text, target, format: 'text' };
  if (source) body.source = source;
  const res = await fetch(`${API}?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || 'Translation request failed');
  return json.data.translations[0];
};

const translateOne = async (text) => {
  const out = { detected: 'en', en: null, am: null, om: null };

  if (ETHIOPIC.test(text)) {
    out.detected = 'am';                                  // Ethiopic script = Amharic
  } else {
    const first = await callGoogle(text, 'en');           // auto-detect Latin text: English or Oromo
    out.detected = first.detectedSourceLanguage === 'om' ? 'om' : 'en';
    if (out.detected === 'om') out.en = first.translatedText;
  }

  out[out.detected] = text;
  for (const lang of ['en', 'am', 'om']) {
    if (out[lang] === null) out[lang] = (await callGoogle(text, lang, out.detected)).translatedText;
  }
  return out;
};

// @route POST /api/translate   (admin only)   body: { texts: ["...", "..."] }
export const translateTexts = asyncHandler(async (req, res) => {
  const { texts } = req.body;
  if (!process.env.GOOGLE_TRANSLATE_API_KEY) {
    res.status(503);
    throw new Error('Translation is not configured (missing GOOGLE_TRANSLATE_API_KEY)');
  }
  if (!Array.isArray(texts) || texts.length === 0 || texts.length > 100) {
    res.status(400);
    throw new Error('Send between 1 and 100 texts');
  }
  const clean = texts.map((t) => String(t ?? '').slice(0, 5000));
  const results = await Promise.all(clean.map(translateOne));
  res.json({ success: true, results });
});