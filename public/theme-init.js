// Karanlık mod tercihini sayfa boyanmadan önce uygula (beyaz parlama olmasın)
try {
  var d = JSON.parse(localStorage.getItem('sanatci-defteri:v1') || 'null');
  var t = d && d.settings && d.settings.theme;
  if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
