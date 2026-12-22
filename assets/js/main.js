// TFHI site script: mobile menu, header shadow, scroll reveal, counters,
// hero slideshow and ghost-word drift. Motion is skipped for people who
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
    btn.addEventListener('click', function () {
      var open = drawer.hidden;
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }

  // Elements that fade up as they scroll into view
  var auto = document.querySelectorAll('.sec-head, .cards .card, .ways li, .tl li, .panel, .gallery .photo, .pgrid .photo, .form-card, .faq details, .path');
  for (var a = 0; a < auto.length; a++) auto[a].classList.add('rv');
  var items = document.querySelectorAll('.rv');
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

  // Header shadow and ghost-word drift on scroll
  var header = document.querySelector('header.site');
  var ghosts = document.querySelectorAll('.ghost');
  var ticking = false;
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (!reduce && window.innerWidth > 760) {
      var vh = window.innerHeight;
      for (var g = 0; g < ghosts.length; g++) {
        var r = ghosts[g].parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        var x = ((r.top + r.height / 2) / vh - 0.5) * -120;
        ghosts[g].style.setProperty('--gx', x.toFixed(1) + 'px');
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
      if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
    }
    function go(i) {
      i = (i + slides.length) % slides.length;
      load(i); load((i + 1) % slides.length);
      slides[cur].classList.remove('is-on'); dots[cur].classList.remove('is-on');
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
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearTimeout(timer); else restart();
    });
    // load the second slide after the page has settled
    window.addEventListener('load', function () { load(1); });
    setPlaying(playing);
  }
})();
