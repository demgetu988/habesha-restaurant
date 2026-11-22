import { getCachedTranslations, translateTexts, seedTranslations } from '../services/translationService';

// Translates the text that is on the page (and any text that appears later) into `language`.
// It only changes the TEXT of existing nodes (and placeholder / title / alt / aria-label),
// never the page structure, so React keeps working normally.
// Original English text is remembered, so switching back to English restores everything.
//
// Not translated: anything inside translate="no" / .notranslate, code, scripts, text typed in
// fields, Amharic text, numbers and prices, e-mails and links.

const ATTRIBUTES = ['placeholder', 'title', 'alt', 'aria-label'];
const ATTR_SELECTOR = ATTRIBUTES.map((a) => `[${a}]`).join(',');
const SKIP_COMMON = '[translate="no"], .notranslate, script, style, noscript, code, pre, [contenteditable="true"]';
const SKIP_TEXT = `${SKIP_COMMON}, textarea, svg`;

const ETHIOPIC = /[\u1200-\u137F]/;
const LATIN_WORD = /[A-Za-z]{2,}/;
const PRICE_ONLY = /^[\d\s.,:+\-/%()]*(ETB)?[\d\s.,:+\-/%()]*$/i;
const EMAIL_OR_LINK = /^(https?:\/\/|www\.)|@.+\./i;

const shouldTranslate = (text) => {
  const t = (text || '').trim();
  return (
    t.length >= 2 &&
    t.length <= 2000 &&
    LATIN_WORD.test(t) &&
    !ETHIOPIC.test(t) &&
    !PRICE_ONLY.test(t) &&
    !EMAIL_OR_LINK.test(t)
  );
};

const splitSpaces = (text) => {
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return { lead: m[1], trail: m[3] };
};

// Returns a function that stops the translator and puts the English text back.
export const startDomTranslation = (language, { seedPairs = [], root = document.body } = {}) => {
  seedTranslations(seedPairs, language);

  let stopped = false;
  let timer = null;

  const textState = new WeakMap(); // text node -> { original, applied }
  const attrState = new WeakMap(); // element -> { [attr]: { original, applied } }
  const trackedText = new Set();
  const trackedEls = new Set();
  const pendingText = new Set();
  const pendingEls = new Set();

  const collect = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      pendingText.add(node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) pendingText.add(walker.currentNode);
    if (node.matches(ATTR_SELECTOR)) pendingEls.add(node);
    node.querySelectorAll(ATTR_SELECTOR).forEach((el) => pendingEls.add(el));
  };

  const apply = (jobs, results) => {
    jobs.forEach((job) => {
      const translated = results.get(job.original.trim());
      if (!translated) return;

      if (job.node) {
        const { node } = job;
        const st = textState.get(node);
        if (!st || !node.isConnected || node.data !== job.original) return; // changed meanwhile
        const { lead, trail } = splitSpaces(job.original);
        const next = `${lead}${translated}${trail}`;
        if (next === node.data) return;
        st.applied = next;
        node.data = next;
      } else {
        const { el, attr } = job;
        const st = attrState.get(el)?.[attr];
        if (!st || !el.isConnected || el.getAttribute(attr) !== job.original) return;
        if (translated === job.original) return;
        st.applied = translated;
        el.setAttribute(attr, translated);
      }
    });
  };

  const run = async () => {
    timer = null;
    if (stopped) return;

    trackedText.forEach((n) => {
      if (!n.isConnected) trackedText.delete(n);
    });
    trackedEls.forEach((e) => {
      if (!e.isConnected) trackedEls.delete(e);
    });

    const jobs = [];

    pendingText.forEach((node) => {
      const parent = node.parentElement;
      if (!node.isConnected || !parent || parent.closest(SKIP_TEXT)) return;
      const current = node.data;
      const st = textState.get(node);
      if (st && st.applied !== null && current === st.applied) return; // our own change
      if (!shouldTranslate(current)) {
        textState.delete(node);
        trackedText.delete(node);
        return;
      }
      textState.set(node, { original: current, applied: null });
      trackedText.add(node);
      jobs.push({ node, original: current });
    });
    pendingText.clear();

    pendingEls.forEach((el) => {
      if (!el.isConnected || el.closest(SKIP_COMMON)) return;
      let states = attrState.get(el);
      if (!states) {
        states = {};
        attrState.set(el, states);
      }
      ATTRIBUTES.forEach((attr) => {
        if (!el.hasAttribute(attr)) return;
        const current = el.getAttribute(attr);
        const st = states[attr];
        if (st && st.applied !== null && current === st.applied) return;
        if (!shouldTranslate(current)) {
          delete states[attr];
          return;
        }
        states[attr] = { original: current, applied: null };
        trackedEls.add(el);
        jobs.push({ el, attr, original: current });
      });
    });
    pendingEls.clear();

    if (jobs.length === 0) return;

    const texts = [...new Set(jobs.map((j) => j.original.trim()))];

    // 1) Instant: hand-written and already translated texts
    const cached = getCachedTranslations(texts, language);
    const results = new Map();
    texts.forEach((t, i) => {
      if (cached[i] !== t) results.set(t, cached[i]);
    });
    apply(jobs, results);

    // 2) The rest: ask the server (Google Cloud Translation)
    const missing = texts.filter((t) => !results.has(t));
    if (missing.length > 0) {
      const translated = await translateTexts(missing, language);
      if (stopped) return;
      const more = new Map();
      missing.forEach((t, i) => {
        if (translated[i] && translated[i] !== t) more.set(t, translated[i]);
      });
      apply(jobs, more);
    }
  };

  const schedule = () => {
    if (!timer && !stopped) timer = setTimeout(run, 120);
  };

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.type === 'childList') m.addedNodes.forEach(collect);
      else if (m.type === 'characterData') pendingText.add(m.target);
      else if (m.type === 'attributes') pendingEls.add(m.target);
    });
    schedule();
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTES
  });

  collect(root);
  schedule();

  return () => {
    stopped = true;
    observer.disconnect();
    if (timer) clearTimeout(timer);

    trackedText.forEach((node) => {
      const st = textState.get(node);
      if (st && st.applied !== null && node.isConnected && node.data === st.applied) node.data = st.original;
    });
    trackedEls.forEach((el) => {
      const states = attrState.get(el);
      if (!states) return;
      ATTRIBUTES.forEach((attr) => {
        const st = states[attr];
        if (st && st.applied !== null && el.getAttribute(attr) === st.applied) el.setAttribute(attr, st.original);
      });
    });
    trackedText.clear();
    trackedEls.clear();
  };
};
