// src/components/MultiLangField.jsx
import { useState } from 'react';

const LANGUAGES = [
  { code: 'en', label: 'ENG' },
  { code: 'amh', label: 'አማርኛ' },
  { code: 'oro', label: 'Oromoo' }
];

export const MultiLangField = ({ label, values = {}, onChange, type = 'text', rows = 3, hint }) => {
  const [lang, setLang] = useState('en');

  // Ensure values is treated as an object (fallback for legacy string data)
  const getSafeValues = () => {
    if (typeof values === 'string') {
      return { en: values, amh: '', oro: '' };
    }
    return values || { en: '', amh: '', oro: '' };
  };

  const currentValues = getSafeValues();

  const handleChange = (e) => {
    onChange({
      ...currentValues,
      [lang]: e.target.value
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {label}
        </label>
        {/* Language Tabs Selector */}
        <div className="flex bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200 dark:border-gray-700">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md transition cursor-pointer ${
                lang === l.code
                  ? 'bg-amber-500 text-black shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {type === 'textarea' ? (
        <textarea
          rows={rows}
          value={currentValues[lang] || ''}
          onChange={handleChange}
          placeholder={`Enter ${label.toLowerCase()} in ${LANGUAGES.find(l => l.code === lang)?.label}...`}
          className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
        />
      ) : (
        <input
          type="text"
          value={currentValues[lang] || ''}
          onChange={handleChange}
          placeholder={`Enter ${label.toLowerCase()} in ${LANGUAGES.find(l => l.code === lang)?.label}...`}
          className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
        />
      )}
      {hint && <span className="block text-[11px] text-gray-400">{hint}</span>}
    </div>
  );
};