import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { Language } from '../../i18n/translations';
import { Globe, ChevronDown } from 'lucide-react';

export const LanguageSelector: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { language, setLanguage } = useRadar();
  const [isOpen, setIsOpen] = useState(false);

  const languages: { id: Language; label: string; flag: string; code: string }[] = [
    { id: 'ru', label: 'Русский', flag: '🇷🇺', code: 'RU' },
    { id: 'en', label: 'English', flag: '🇬🇧', code: 'EN' },
    { id: 'de', label: 'Deutsch', flag: '🇩🇪', code: 'DE' },
    { id: 'uz', label: "O'zbekcha", flag: '🇺🇿', code: 'UZ' },
  ];

  const current = languages.find((l) => l.id === language) || languages[0];

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        title="Change Language"
      >
        <span className="text-sm">{current.flag}</span>
        {!compact && <span className="font-mono text-xs font-bold">{current.code}</span>}
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-36 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-1.5 z-50">
          {languages.map((l) => (
            <button
              key={l.id}
              onClick={() => {
                setLanguage(l.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                language === l.id
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{l.flag}</span>
                <span>{l.label}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
