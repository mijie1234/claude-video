// Language toggle (BM / EN) for the sales pages, remembered on this device.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('lew-site-lang'); } catch (e) {}
  var lang = saved || ((navigator.language || '').toLowerCase().indexOf('ms') === 0 ? 'ms' : root.dataset.lang || 'ms');
  function set(l) { root.dataset.lang = l; root.lang = l; try { localStorage.setItem('lew-site-lang', l); } catch (e) {} }
  set(lang);
  document.querySelectorAll('.lang-toggle').forEach(function (b) {
    b.addEventListener('click', function () { set(root.dataset.lang === 'ms' ? 'en' : 'ms'); });
  });
  if (/[?&]need=pass/.test(location.search)) { var n = document.getElementById('need-pass'); if (n) n.hidden = false; }
  // Payment link not configured yet: keep the buy buttons pointing at the price section.
  document.querySelectorAll('a[href="#buy"].green').forEach(function (a) { a.title = 'Payment link not configured'; });
})();
