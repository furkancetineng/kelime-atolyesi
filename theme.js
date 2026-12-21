// Tema, ilk boyamadan önce uygulanır ki sayfa yanıp sönmesin.
try {
  var s = JSON.parse(localStorage.getItem('ka:settings') || '{}');
  var t = s.theme || 'system';
  var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.classList.add('dark');
} catch (e) {}
