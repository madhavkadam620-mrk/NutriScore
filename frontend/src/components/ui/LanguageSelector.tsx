import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Locale, localeNames } from '../../i18n/translations';
import { cn } from '../../utils/cn';

const LOCALES: Locale[] = ['en', 'hi', 'mr'];

export const LanguageSelector: React.FC<{ className?: string }> = ({ className }) => {
  const { locale, setLocale } = useLanguage();

  return (
    <div className={cn('flex items-center gap-1', className)} role="group" aria-label="Language selector">
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          className={cn(
            'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500',
            locale === l
              ? 'bg-brand-700 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          )}
          aria-pressed={locale === l}
          title={localeNames[l]}
        >
          {localeNames[l]}
        </button>
      ))}
    </div>
  );
};
