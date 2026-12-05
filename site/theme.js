// Apply the palette before first paint, including on deep links into reception.
(() => {
  const key = 'alpha:tema';
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Private storage is optional. */ }
  function apply() {
    const theme = ['dark', 'light'].includes(preference) ? preference : system.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0e1e2a' : '#EAF4FA';
    window.dispatchEvent(new Event('alpha-theme'));
  }
  window.AlphaTheme = {toggle() {
    preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, preference); } catch { /* Applies for this page. */ }
    apply();
  }};
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { preference = event.newValue; apply(); }
  });
  apply();
})();
