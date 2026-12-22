// Mobile menu toggle
(function () {
  var btn = document.getElementById('menu-btn');
  var drawer = document.getElementById('drawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', function () {
    var open = drawer.hidden;
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  });
})();
