(() => {
  'use strict';

  // Shared bilingual (ID / EN) state manager persisted via URL query param and localStorage
  // so language selection survives cross-folder navigation on both http:// and file://.

  const STORAGE_KEY = 'parindra.lang.v1';
  const listeners = new Set();

  function readInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get('lang') || '').toLowerCase();
      if (q === 'id' || q === 'en') {
        try { window.localStorage.setItem(STORAGE_KEY, q); } catch {}
        return q;
      }
    } catch {}
    try {
      const saved = (window.localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      if (saved === 'id' || saved === 'en') return saved;
    } catch {}
    return 'id';
  }

  let currentLang = readInitialLang();
  document.documentElement.lang = currentLang;

  function getLang() {
    return currentLang;
  }

  function setLang(next) {
    const normalized = next === 'en' ? 'en' : 'id';
    currentLang = normalized;
    document.documentElement.lang = normalized;
    try { window.localStorage.setItem(STORAGE_KEY, normalized); } catch {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', normalized);
      window.history.replaceState(null, '', url.toString());
    } catch {}
    listeners.forEach((cb) => {
      try { cb(normalized); } catch {}
    });
    return normalized;
  }

  function onChange(cb) {
    if (typeof cb !== 'function') return () => {};
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function pick(idText, enText) {
    return currentLang === 'en' ? enText : idText;
  }

  function withLang(relativeUrl, extraParams = {}) {
    const [base, query = ''] = String(relativeUrl).split('?');
    const params = new URLSearchParams(query);
    params.set('lang', currentLang);
    for (const [k, v] of Object.entries(extraParams)) {
      if (v !== undefined && v !== null) params.set(k, String(v));
    }
    return `${base}?${params.toString()}`;
  }

  window.ParindraI18n = {
    getLang,
    setLang,
    onChange,
    pick,
    withLang,
  };
})();
