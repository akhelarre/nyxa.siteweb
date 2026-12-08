(() => {
  const getStoredTheme = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('theme');
        if (stored === 'dark' || stored === 'light') return stored;
      }
    } catch {}
    return null;
  };

  const setStoredTheme = (value) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('theme', value);
      }
    } catch {}
  };

  const theme =
    getStoredTheme() ??
    (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

  if (theme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }

  setStoredTheme(theme);

  const bindToggle = () => {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      setStoredTheme(isDark ? 'dark' : 'light');
    });
  };

  if (document.readyState === 'loading' && !document.getElementById('themeToggle')) {
    document.addEventListener('DOMContentLoaded', bindToggle, { once: true });
  } else {
    bindToggle();
  }
})();
