(() => {
  try {
    const stored = localStorage.getItem('texura.theme');
    const dark = stored === 'dark' || (!stored && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.setAttribute('data-ds-dark-theme', '');
  } catch (_) {
    // Theme preference is optional; React applies the default theme later.
  }
})();
