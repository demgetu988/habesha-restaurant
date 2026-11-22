import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage, getSeedPairs } from '../context/LanguageContext';
import { startDomTranslation } from '../utils/domTranslate';

// Translates the whole public website when Amharic or Afaan Oromoo is selected.
// Put <DomTranslator /> once inside the router and LanguageProvider (App.jsx).
// The admin area stays in English.
const DomTranslator = () => {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const enabled = language !== 'en' && !pathname.startsWith('/admin');

  useEffect(() => {
    if (!enabled) return undefined;
    return startDomTranslation(language, { seedPairs: getSeedPairs(language) });
  }, [enabled, language]);

  return null;
};

export default DomTranslator;
