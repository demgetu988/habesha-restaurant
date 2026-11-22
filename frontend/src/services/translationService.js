import api from './api';

// Sends text to YOUR backend (/api/translate), which calls Google Cloud Translation.
// The Google API key never goes into the React app.
// Results are cached in the browser, so the same text is never translated twice.

const CACHE_KEY = 'habesha_translations_v1';
const MAX_ITEMS = 40; // texts per request
const MAX_CHARS = 4500; // characters per request

const BACKOFF_MS = 30000; // after a failed request, wait before asking the server again
const status = { lastErrorAt: 0 };

let memoryCache = null;

const loadCache = () => {
  if (memoryCache) return memoryCache;
  try {
    memoryCache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
  } catch (e) {
    memoryCache = {};
  }
  return memoryCache;
};

const saveCache = () => {
  try {
    const keys = Object.keys(memoryCache);
    if (keys.length > 6000) {
      keys.slice(0, keys.length - 6000).forEach((k) => delete memoryCache[k]);
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
  } catch (e) {
    /* storage full or unavailable */
  }
};

const hash = (text) => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
};

const keyOf = (source, target, text) => `${source || 'auto'}>${target}|${text.length}|${hash(text)}`;

// Store ready-made translations (for example your own hand-written ones) so they are used
// first and never sent to Google.  pairs: [[englishText, translatedText], ...]
export const seedTranslations = (pairs, target, { source = 'en' } = {}) => {
  if (!target || target === source) return;
  const cache = loadCache();
  let changed = false;
  pairs.forEach(([text, translated]) => {
    if (!text || !translated) return;
    const key = keyOf(source, target, text);
    if (cache[key] !== translated) {
      cache[key] = translated;
      changed = true;
    }
  });
  if (changed) saveCache();
};

// Instant, no network: returns the cached translation, or the original text if none yet
export const getCachedTranslations = (texts, target, { source = 'en' } = {}) => {
  if (!target || target === source) return texts;
  const cache = loadCache();
  return texts.map((text) => (text && cache[keyOf(source, target, text)]) || text);
};

// texts: string[]   target: 'am' | 'om' | 'en'   source: 'en' (default) or null = auto-detect
// Always resolves. If translation is unavailable, the original texts come back unchanged.
export const translateTexts = async (texts, target, { source = 'en' } = {}) => {
  if (!target || target === source) return texts;

  const cache = loadCache();
  const pending = [
    ...new Set(texts.filter((t) => t && t.trim() && !cache[keyOf(source, target, t)]))
  ];

  const batches = [];
  let current = [];
  let chars = 0;
  pending.forEach((text) => {
    const size = Math.min(text.length, MAX_CHARS);
    if (current.length && (current.length >= MAX_ITEMS || chars + size > MAX_CHARS)) {
      batches.push(current);
      current = [];
      chars = 0;
    }
    current.push(text);
    chars += size;
  });
  if (current.length) batches.push(current);

  let changed = false;
  const serverPaused = Date.now() - status.lastErrorAt < BACKOFF_MS;
  for (const batch of serverPaused ? [] : batches) {
    try {
      const res = await api.post('/translate', {
        texts: batch.map((t) => t.slice(0, MAX_CHARS)),
        target,
        source: source || undefined
      });
      const body = res?.data ?? res;
      const translations = body?.translations;
      if (Array.isArray(translations) && translations.length === batch.length) {
        batch.forEach((text, i) => {
          if (translations[i]) cache[keyOf(source, target, text)] = translations[i];
        });
        changed = true;
      }
    } catch (error) {
      const code = error?.response?.status;
      const reason = error?.response?.data?.message || error?.message || error;
      console.warn(`[translator] The translation server did not answer${code ? ` (HTTP ${code})` : ''}: ${reason}. ` +
        'Only the built-in translations are shown. Open /api/translate/status on your backend to see why.');
      status.lastErrorAt = Date.now();
      break; // backend offline or not configured: stop and keep the original text
    }
  }

  if (changed) saveCache();
  return texts.map((text) => (text && cache[keyOf(source, target, text)]) || text);
};
