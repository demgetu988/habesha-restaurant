// backend/routes/translateRoutes.js
// Safe proxy to Google Cloud Translation (Basic v2). The API key stays on the server.
//
// Saving money:
//   1. memory cache + MySQL table `translation_cache` (run sql/translation_cache.sql once):
//      a sentence is sent to Google only the first time anyone needs it
//   2. a daily and a per-visitor limit on NEW characters (set your own in .env)
//
// .env:  GOOGLE_TRANSLATE_API_KEY=...
//        TRANSLATE_DAILY_CHAR_LIMIT=100000   (optional, new characters per day for everyone)
import crypto from 'crypto';
import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

const ENDPOINT = 'https://translation.googleapis.com/language/translate/v2';
const ALLOWED_LANGUAGES = new Set(['en', 'am', 'om']);
const MAX_ITEMS = 50;
const MAX_CHARS = 5000; // total characters per request
const MAX_CACHE_ENTRIES = 5000;
const RATE_LIMIT = 60; // requests per minute per visitor
const VISITOR_NEW_CHARS_PER_HOUR = 40000;

const memoryCache = new Map(); // cache key -> translated text
const visitors = new Map(); // ip -> { count, resetAt, chars, charsResetAt }
const daily = { day: '', chars: 0 };

const hashOf = (source, target, text) =>
  crypto.createHash('sha256').update(`${source || 'auto'}>${target}|${text}`).digest('hex');

const dailyLimit = () => Number(process.env.TRANSLATE_DAILY_CHAR_LIMIT) || 100000;

const visitorEntry = (ip) => {
  const now = Date.now();
  let entry = visitors.get(ip);
  if (!entry) {
    entry = { count: 0, resetAt: now + 60000, chars: 0, charsResetAt: now + 3600000 };
    visitors.set(ip, entry);
  }
  if (entry.resetAt < now) {
    entry.count = 0;
    entry.resetAt = now + 60000;
  }
  if (entry.charsResetAt < now) {
    entry.chars = 0;
    entry.charsResetAt = now + 3600000;
  }
  return entry;
};

const today = () => new Date().toISOString().slice(0, 10);

const remember = (key, value) => {
  if (memoryCache.size >= MAX_CACHE_ENTRIES) memoryCache.delete(memoryCache.keys().next().value);
  memoryCache.set(key, value);
};

// Open http://localhost:5000/api/translate/status in the browser to see if translation works.
let statusCache = { at: 0, body: null };
router.get('/status', async (req, res) => {
  if (statusCache.body && Date.now() - statusCache.at < 60000) return res.json(statusCache.body);

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  const body = { keyConfigured: Boolean(apiKey), databaseCache: false, googleAnswers: false, sample: null, hint: '' };

  try {
    await pool.query('SELECT 1 FROM translation_cache LIMIT 1');
    body.databaseCache = true;
  } catch (error) {
    body.hint += 'Table translation_cache is missing: run sql/translation_cache.sql. ';
  }

  if (!apiKey) {
    body.hint += 'GOOGLE_TRANSLATE_API_KEY is empty: add it to backend/.env and restart the server.';
  } else {
    try {
      const response = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: ['Welcome'], target: 'am', source: 'en', format: 'text' })
      });
      if (response.ok) {
        const data = await response.json();
        body.googleAnswers = true;
        body.sample = data?.data?.translations?.[0]?.translatedText || null;
      } else {
        const detail = await response.text();
        body.hint += `Google answered HTTP ${response.status}. Check that Cloud Translation API is enabled, billing is active and the key is allowed to use it. ${detail.slice(0, 200)}`;
      }
    } catch (error) {
      body.hint += `The server could not reach Google: ${error.message}`;
    }
  }

  statusCache = { at: Date.now(), body };
  return res.json(body);
});

router.post('/', async (req, res) => {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY; // read here, after .env is loaded
  if (!apiKey) {
    return res.status(503).json({ message: 'Translation is not configured on the server.' });
  }

  const { texts, target, source } = req.body || {};

  if (
    !Array.isArray(texts) ||
    texts.length === 0 ||
    texts.length > MAX_ITEMS ||
    !texts.every((t) => typeof t === 'string')
  ) {
    return res.status(400).json({ message: `Send 1 to ${MAX_ITEMS} texts.` });
  }
  if (!ALLOWED_LANGUAGES.has(target) || (source && !ALLOWED_LANGUAGES.has(source))) {
    return res.status(400).json({ message: 'Unsupported language.' });
  }
  if (texts.reduce((sum, t) => sum + t.length, 0) > MAX_CHARS) {
    return res.status(413).json({ message: 'Text is too long.' });
  }

  const visitor = visitorEntry(req.ip);
  visitor.count += 1;
  if (visitor.count > RATE_LIMIT) {
    return res.status(429).json({ message: 'Too many translation requests. Please wait a minute.' });
  }

  try {
    // null = not translated (the browser must not remember it)
    const result = texts.map((text) => (text.trim() ? null : text));
    const keys = texts.map((text) => hashOf(source, target, text));

    // 1) memory cache
    texts.forEach((text, i) => {
      if (result[i] === null && memoryCache.has(keys[i])) result[i] = memoryCache.get(keys[i]);
    });

    // 2) MySQL cache
    let pending = result.map((value, i) => (value === null ? i : -1)).filter((i) => i >= 0);
    if (pending.length > 0) {
      try {
        const [rows] = await pool.query(
          'SELECT cache_key, translated_text FROM translation_cache WHERE cache_key IN (?)',
          [pending.map((i) => keys[i])]
        );
        const found = new Map(rows.map((r) => [r.cache_key, r.translated_text]));
        pending.forEach((i) => {
          if (found.has(keys[i])) {
            result[i] = found.get(keys[i]);
            remember(keys[i], result[i]);
          }
        });
      } catch (error) {
        console.warn('translation_cache not available (run sql/translation_cache.sql):', error.message);
      }
      pending = pending.filter((i) => result[i] === null);
    }

    // 3) Google, only for what is really new, and only inside the limits
    if (pending.length > 0) {
      const newChars = pending.reduce((sum, i) => sum + texts[i].length, 0);

      if (daily.day !== today()) {
        daily.day = today();
        daily.chars = 0;
      }
      if (daily.chars + newChars > dailyLimit() || visitor.chars + newChars > VISITOR_NEW_CHARS_PER_HOUR) {
        console.warn('Translation limit reached; new texts are left untranslated.');
        return res.json({ translations: result });
      }

      const body = { q: pending.map((i) => texts[i]), target, format: 'text' };
      if (source) body.source = source;

      const response = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        console.error('Google Translate error:', response.status, await response.text());
        return res.status(502).json({ message: 'Translation service error.' });
      }

      daily.chars += newChars;
      visitor.chars += newChars;

      const data = await response.json();
      const translated = data?.data?.translations || [];
      const rowsToSave = [];
      pending.forEach((textIndex, i) => {
        const value = translated[i]?.translatedText;
        if (!value) return;
        result[textIndex] = value;
        remember(keys[textIndex], value);
        rowsToSave.push([keys[textIndex], source || null, target, texts[textIndex], value]);
      });

      if (rowsToSave.length > 0) {
        try {
          await pool.query(
            'INSERT INTO translation_cache (cache_key, source_lang, target_lang, source_text, translated_text) VALUES ? ON DUPLICATE KEY UPDATE translated_text = VALUES(translated_text)',
            [rowsToSave]
          );
        } catch (error) {
          console.warn('Could not save translations to MySQL:', error.message);
        }
      }
    }

    return res.json({ translations: result });
  } catch (error) {
    console.error('Translate route failed:', error);
    return res.status(500).json({ message: 'Translation failed.' });
  }
});

export default router;
