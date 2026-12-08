(() => {
  const STORAGE_KEY = 'nyxa_lang_pref';

  const getStoredLang = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'es' || stored === 'en') return stored;
      }
    } catch {}
    return null;
  };

  const setStoredLang = (value) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, value);
      }
    } catch {}
  };

  const detectBrowserLang = () => {
    try {
      const candidates =
        Array.isArray(navigator.languages) && navigator.languages.length > 0
          ? navigator.languages
          : [navigator.language || ''];

      for (const raw of candidates) {
        if (typeof raw !== 'string') continue;
        const base = raw.trim().toLowerCase().split(/[-_]/)[0];
        if (base === 'es' || base === 'en') {
          return base;
        }
      }
    } catch {}
    return null;
  };

  const isAutomatedClient = () => {
    try {
      if (navigator.webdriver) return true;
      return /bot|crawl|spider|slurp|bingpreview|lighthouse/i.test(navigator.userAgent || '');
    } catch {}
    return false;
  };

  const scriptEl = document.currentScript;
  const currentLang = scriptEl?.getAttribute('data-lang');
  const esPath = scriptEl?.getAttribute('data-es-path');
  const enPath = scriptEl?.getAttribute('data-en-path');
  const noindex = scriptEl?.getAttribute('data-noindex') === '1';

  const detectedLang = detectBrowserLang();
  if (detectedLang) {
    document.documentElement.dataset.browserLang = detectedLang;
  }

  if (!noindex && !isAutomatedClient() && (currentLang === 'es' || currentLang === 'en')) {
    const preferredLang = getStoredLang() ?? detectedLang;
    if (preferredLang && preferredLang !== currentLang) {
      const targetPath = preferredLang === 'en' ? enPath : esPath;
      if (targetPath && targetPath !== window.location.pathname) {
        window.location.replace(targetPath + window.location.search + window.location.hash);
        return;
      }
    }
  }

  const bindSwitcher = () => {
    const links = document.querySelectorAll('.lang-switch[data-target-lang]');
    links.forEach((link) => {
      link.addEventListener('click', () => {
        const target = link.getAttribute('data-target-lang');
        if (target === 'es' || target === 'en') {
          setStoredLang(target);
        }
      });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSwitcher, { once: true });
  } else {
    bindSwitcher();
  }
})();
