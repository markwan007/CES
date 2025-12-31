import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1">
      <Globe className="w-4 h-4 text-gray-600" />
      <button
        onClick={() => setLanguage('en')}
        className={`text-xs font-bold px-2 py-1 transition-all ${
          language === 'en' 
            ? 'text-black border-b-2 border-black' 
            : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        ENG
      </button>
      <span className="text-gray-300">|</span>
      <button
        onClick={() => setLanguage('zh')}
        className={`text-xs font-bold px-2 py-1 transition-all ${
          language === 'zh' 
            ? 'text-black border-b-2 border-black' 
            : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        中文
      </button>
    </div>
  );
};

