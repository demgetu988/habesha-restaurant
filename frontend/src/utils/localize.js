// src/utils/localize.js
// Reads multi-language fields saved by the admin pages: { en: '...', amh: '...', oro: '...' }
// The site language codes are 'en' | 'am' | 'om'; the admin stores 'amh' and 'oro'. This maps between them.

const KEYS = { en: 'en', am: 'amh', amh: 'amh', om: 'oro', oro: 'oro' };

export const isLangObject = (v) =>
  !!v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  (('en' in v) || ('amh' in v) || ('oro' in v));

// pick(food.name, language) -> text in the visitor's language, falls back to English, then any language
export const pick = (value, language = 'en') => {
  if (value === null || value === undefined) return '';
  if (!isLangObject(value)) return typeof value === 'object' ? '' : value;
  const wanted = String(value[KEYS[language] || 'en'] ?? '').trim();
  return wanted || String(value.en ?? '').trim() || String(value.amh ?? '').trim() || String(value.oro ?? '').trim();
};

// Turns every { en, amh, oro } inside an object/array into a plain string.
// Lets you pass admin data to existing components (FoodCard, RoomCard, AboutSection...) without editing them.
export const localizeDeep = (value, language = 'en') => {
  if (Array.isArray(value)) return value.map((v) => localizeDeep(v, language));
  if (isLangObject(value)) return pick(value, language);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeDeep(v, language)]));
  }
  return value;
};