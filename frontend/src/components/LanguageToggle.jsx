import { LANGUAGES, useLanguage } from '../context/LanguageContext';

const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      translate="no"
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-full bg-gray-100 dark:bg-gray-800 p-0.5"
    >
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          type="button"
          title={lang.label}
          aria-pressed={language === lang.code}
          onClick={() => setLanguage(lang.code)}
          className={`px-2 py-0.5 text-[11px] xl:text-xs font-bold rounded-full transition cursor-pointer ${
            language === lang.code
              ? 'bg-amber-500 text-black'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          {lang.short}
        </button>
      ))}
    </div>
  );
};

export default LanguageToggle;
