// src/utils/autoTranslate.js
// Fills the empty language boxes of every { en, amh, oro } field before the admin saves.
// The admin can type in ANY of the three languages (even in the wrong tab); the other two are translated.
import { toast } from 'react-toastify';
import api from '../services/api';
import { isLangObject } from './localize';

const KEYS = ['en', 'amh', 'oro'];           // keys stored by the admin pages
const TO_API = { en: 'en', amh: 'am', oro: 'om' };
const FROM_API = { en: 'en', am: 'amh', om: 'oro' };
const filled = (v) => String(v ?? '').trim();

export const translateMissing = async (data) => {
  const copy = JSON.parse(JSON.stringify(data ?? {}));
  const jobs = [];

  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return undefined;
    if (isLangObject(node)) {
      const has = KEYS.filter((k) => filled(node[k]));
      if (has.length > 0 && has.length < KEYS.length) jobs.push({ node, sourceKey: has[0] });
      return undefined;
    }
    return Object.values(node).forEach(walk);
  };
  walk(copy);
  if (jobs.length === 0) return copy;

  try {
    const res = await api.post('/translate', { texts: jobs.map((j) => filled(j.node[j.sourceKey])) });
    const body = res?.data ?? res;
    const results = body?.results || [];

    jobs.forEach((job, i) => {
      const r = results[i];
      if (!r) return;
      const sourceText = filled(job.node[job.sourceKey]);
      const detectedKey = FROM_API[r.detected] || 'en';
      const next = { ...job.node };
      KEYS.forEach((k) => {
        if (k === detectedKey) next[k] = sourceText;                       // text goes in its real language box
        else if (k === job.sourceKey || !filled(job.node[k])) next[k] = r[TO_API[k]] || job.node[k] || '';
        // otherwise the admin already typed this language: keep it
      });
      Object.assign(job.node, next);
    });
  } catch (err) {
    console.error('Auto-translate failed:', err);
    toast.warning('Auto-translate is not available right now. Saved with the text you typed.');
  }
  return copy;
};