
import React from 'react';

type Language = 'en' | 'sw' | 'fr';

interface LanguageToggleProps {
  selectedLang: Language;
  onSelectLang: (lang: Language) => void;
}

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'sw', label: 'SW' },
  { id: 'fr', label: 'FR' },
];

const LanguageToggle: React.FC<LanguageToggleProps> = ({ selectedLang, onSelectLang }) => {
  return (
    <div className="flex items-center justify-end space-x-1 bg-gray-100 p-1 rounded-full my-2">
      {LANGUAGES.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onSelectLang(id)}
          className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-300 ${
            selectedLang === id
              ? 'bg-green-600 text-white shadow'
              : 'bg-transparent text-gray-600 hover:bg-gray-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default LanguageToggle;
