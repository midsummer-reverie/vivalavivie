'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'codes_color_theme';

export function CodesThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const syncSavedTheme = () => {
      let dark = false;
      try {
        dark = window.localStorage.getItem(STORAGE_KEY) === 'dark';
      } catch {
        // Keep the in-memory theme usable if browser storage is unavailable.
      }
      setIsDark(dark);
      document.documentElement.dataset.codesTheme = dark ? 'dark' : 'light';
    };
    syncSavedTheme();
    window.addEventListener('storage', syncSavedTheme);
    return () => window.removeEventListener('storage', syncSavedTheme);
  }, []);

  const toggle = () => {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextIsDark ? 'dark' : 'light');
    } catch {
      // Theme still changes for this page even when browser storage is blocked.
    }
    document.documentElement.dataset.codesTheme = nextIsDark ? 'dark' : 'light';
  };

  return (
    <button
      className="codes-theme-toggle"
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'เปลี่ยนเป็น Light Mode' : 'เปลี่ยนเป็น Dark Mode'}
      title={isDark ? 'เปลี่ยนเป็น Light Mode' : 'เปลี่ยนเป็น Dark Mode'}
      style={{
        position: 'fixed',
        zIndex: 500,
        top: '12px',
        right: '12px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        border: '1px solid rgba(168,85,247,.55)',
        borderRadius: 999,
        padding: '7px 11px',
        color: isDark ? '#f5d0fe' : '#5b21b6',
        background: isDark ? 'rgba(31,25,42,.94)' : 'rgba(255,255,255,.92)',
        boxShadow: '0 3px 14px rgba(30,20,50,.18)',
        fontSize: '.78rem',
        fontWeight: 700,
        cursor: 'pointer',
        backdropFilter: 'blur(8px)',
      }}
    >
      {isDark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
}
