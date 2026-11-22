// Helpers that prepare [English, translated] pairs for the page translator.

// Adds a lowercase and an UPPERCASE variant of every pair (some pages show "breakfast" or "PRICE").
// The exact pairs come last, so they win.
export const withCaseVariants = (pairs) => {
  const variants = [];
  pairs.forEach(([english, translated]) => {
    const lower = english.toLowerCase();
    if (lower !== english) variants.push([lower, translated]);
    if (english.length <= 40) {
      const upper = english.toUpperCase();
      if (upper !== english) variants.push([upper, translated]);
    }
  });
  return [...variants, ...pairs];
};

// Texts the admin translated in Admin > Site Content are saved next to the English text:
//   { title: "Our Gallery", title_am: "...", title_om: "..." }
// This turns them into [English, translated] pairs for one language ('am' or 'om').
export const getContentSeedPairs = (content, target) => {
  const suffix = `_${target}`;
  const pairs = [];

  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (!node || typeof node !== 'object') return;
    Object.keys(node).forEach((key) => {
      const value = node[key];
      if (typeof value === 'string') {
        const translated = node[`${key}${suffix}`];
        if (value.trim() && typeof translated === 'string' && translated.trim()) {
          pairs.push([value.trim(), translated.trim()]);
        }
      } else {
        walk(value);
      }
    });
  };

  walk(content);
  return pairs;
};
