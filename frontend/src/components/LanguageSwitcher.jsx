import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Check } from 'lucide-react';

const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'ar', label: 'العربية',  flag: '🇸🇦' },
];

const LanguageSwitcher = ({ variant = 'topbar' }) => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const current = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (code) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  const isTopbar = variant === 'topbar';

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        title="Change language"
        style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          padding: isTopbar ? '0.45rem 0.7rem' : '0.6rem 1rem',
          borderRadius: '8px', border: 'none', cursor: 'pointer',
          background: isTopbar ? 'none' : 'rgba(255,255,255,0.1)',
          color: isTopbar ? 'var(--text-muted)' : 'rgba(255,255,255,0.85)',
          fontSize: isTopbar ? '0.78rem' : '0.9rem',
          fontWeight: '700',
          transition: 'background 0.15s, color 0.15s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = isTopbar ? 'var(--surface-hover)' : 'rgba(255,255,255,0.18)';
          if (isTopbar) e.currentTarget.style.color = 'var(--text-main)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = isTopbar ? 'none' : 'rgba(255,255,255,0.1)';
          if (isTopbar) e.currentTarget.style.color = 'var(--text-muted)';
        }}
      >
        {isTopbar ? <Languages size={17} /> : <span style={{ fontSize: '1.1rem' }}>{current.flag}</span>}
        <span>{current.code.toUpperCase()}</span>
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 6px)',
          right: document.documentElement.dir === 'rtl' ? 'auto' : 0,
          left: document.documentElement.dir === 'rtl' ? 0 : 'auto',
          width: '160px',
          background: 'var(--surface-card)',
          border: '1px solid var(--surface-border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          zIndex: 9999,
          animation: 'fadeIn 0.12s ease',
        }}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => select(lang.code)}
              style={{
                width: '100%', padding: '0.7rem 1rem',
                display: 'flex', alignItems: 'center', gap: '0.65rem',
                background: lang.code === current.code ? 'var(--accent-light)' : 'none',
                border: 'none', cursor: 'pointer', textAlign: 'start',
                fontSize: '0.875rem', fontWeight: lang.code === current.code ? '700' : '500',
                color: lang.code === current.code ? 'var(--accent)' : 'var(--text-color)',
                borderRadius: 0,
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (lang.code !== current.code) e.currentTarget.style.background = 'var(--surface-hover)'; }}
              onMouseLeave={e => { if (lang.code !== current.code) e.currentTarget.style.background = 'none'; }}
            >
              <span style={{ fontSize: '1.15rem' }}>{lang.flag}</span>
              <span style={{ flex: 1 }}>{lang.label}</span>
              {lang.code === current.code && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
