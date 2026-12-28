// TFHI site script: mobile menu, header shadow, scroll reveal, counters,
// hero slideshow and leaf bloom. Motion is skipped for people who
// ask their device for reduced motion, and the slideshow does not
// autoplay when the browser is in data-saver mode.
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  doc.classList.add('js');

  // Mobile menu
  var btn = document.getElementById('menu-btn');
  var drawer = document.getElementById('drawer');
  if (btn && drawer) {
    var setMenu = function (open) {
      drawer.hidden = !open;
      // Submenus always start closed
      drawer.querySelectorAll('details[open]').forEach(function (d) { d.open = false; });
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    };
    btn.addEventListener('click', function () { setMenu(drawer.hidden); });
    // Close after a choice: links to a section of the current page don't reload it
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) { setMenu(false); btn.focus(); }
    });
  }

  // Long sections: open on wide screens, behind "Read more" on phones.
  // They are open in the HTML, so nothing is hidden if this script doesn't run.
  var mores = document.querySelectorAll('.more');
  if (mores.length && window.matchMedia) {
    var phone = window.matchMedia('(max-width:760px)');
    var setMores = function () { for (var m = 0; m < mores.length; m++) mores[m].open = !phone.matches; };
    setMores();
    if (phone.addEventListener) phone.addEventListener('change', setMores);
  }

  // Elements that fade up as they scroll into view
  var auto = document.querySelectorAll('.sec-head, .cards .card, .ways li, .tl li, .panel, .gallery .photo, .pgrid .photo, .form-card, .faq details, .path');
  for (var a = 0; a < auto.length; a++) auto[a].classList.add('rv');
  var items = document.querySelectorAll('.rv, .vine');
  // Stagger siblings a little
  for (var i = 0; i < items.length; i++) {
    var el = items[i], idx = 0, s = el.previousElementSibling;
    while (s) { if (s.classList.contains('rv')) idx++; s = s.previousElementSibling; }
    el.style.setProperty('--d', Math.min(idx, 4) * 0.09 + 's');
  }
  if (reduce || !('IntersectionObserver' in window)) {
    for (var j = 0; j < items.length; j++) items[j].classList.add('in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var k = 0; k < items.length; k++) io.observe(items[k]);
  }

  // Count-up numbers
  var nums = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var end = +el.getAttribute('data-count'), t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window && nums.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    for (var n = 0; n < nums.length; n++) { nums[n].textContent = '0'; cio.observe(nums[n]); }
  }

  // Hero headline: words rise in one after another
  var h1 = document.querySelector('.hs-copy h1');
  if (h1 && !reduce) {
    var wi = 0;
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.textContent = part;
            inner.style.setProperty('--i', wi++);
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) wrap(c);
      });
    })(h1);
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
  }

  // Header shadow and leaf bloom on scroll
  var header = document.querySelector('header.site');
  var ghosts = document.querySelectorAll('.bloom');
  var ticking = false;
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (!reduce && window.innerWidth > 760) {
      var vh = window.innerHeight;
      for (var g = 0; g < ghosts.length; g++) {
        var r = ghosts[g].parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        // 0 as the section enters, 1 as it leaves
        var t = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
        ghosts[g].style.setProperty('--rot', (t * 70 - 20).toFixed(1) + 'deg');
        ghosts[g].style.setProperty('--sc', (0.8 + t * 0.3).toFixed(3));
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Hero slideshow
  var show = document.querySelector('.hero-show');
  if (show) {
    var slides = show.querySelectorAll('.slide');
    var dots = show.querySelectorAll('.hs-dots button');
    var pauseBtn = show.querySelector('[data-go="pause"]');
    var cur = 0, timer = null, DUR = 6500;
    var playing = !reduce && !saveData;
    show.style.setProperty('--dur', DUR / 1000 + 's');

    function load(i) {
      var img = slides[i] && slides[i].querySelector('img[data-src]');
      var source = slides[i] && slides[i].querySelector('source[data-srcset]');
      if (source) { source.srcset = source.getAttribute('data-srcset'); source.removeAttribute('data-srcset'); }
      if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
    }
    function go(i) {
      i = (i + slides.length) % slides.length;
      load(i); load((i + 1) % slides.length);
      if (i === cur) return restart();
      for (var q = 0; q < slides.length; q++) slides[q].classList.remove('was-on');
      slides[cur].classList.remove('is-on'); slides[cur].classList.add('was-on'); dots[cur].classList.remove('is-on');
      cur = i;
      slides[cur].classList.add('is-on'); dots[cur].classList.add('is-on');
      restart();
    }
    function restart() {
      clearTimeout(timer);
      // restart the progress bar animation
      show.classList.remove('auto'); void show.offsetWidth;
      if (playing) { show.classList.add('auto'); timer = setTimeout(function () { go(cur + 1); }, DUR); }
    }
    function setPlaying(p) {
      playing = p;
      show.classList.toggle('paused', !p);
      pauseBtn.setAttribute('aria-pressed', String(!p));
      pauseBtn.setAttribute('aria-label', p ? 'Pause slideshow' : 'Play slideshow');
      restart();
    }
    for (var d = 0; d < dots.length; d++) {
      (function (i) { dots[i].addEventListener('click', function () { go(i); }); })(d);
    }
    show.querySelector('[data-go="prev"]').addEventListener('click', function () { go(cur - 1); });
    show.querySelector('[data-go="next"]').addEventListener('click', function () { go(cur + 1); });
    pauseBtn.addEventListener('click', function () { setPlaying(!playing); });
    // Swipe left or right on touch screens; mostly vertical moves stay as scrolling
    var x0 = null, y0 = 0;
    show.addEventListener('touchstart', function (e) {
      x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY;
    }, { passive: true });
    show.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearTimeout(timer); else restart();
    });
    // load the second slide after the page has settled
    window.addEventListener('load', function () { load(1); });
    setPlaying(playing);
  }
})();
