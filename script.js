(function () {
  'use strict';
  var root = document.documentElement, KEY = 'theme';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme */
  var tb = document.getElementById('theme');
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function cur() {
    return root.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    tb.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
    tb.setAttribute('aria-pressed', String(t === 'dark'));
  }
  setTheme(saved() || cur());
  tb.addEventListener('click', function () {
    var n = cur() === 'dark' ? 'light' : 'dark';
    setTheme(n);
    try { localStorage.setItem(KEY, n); } catch (e) {}
  });

  /* Reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* Active nav link */
  var links = [].slice.call(document.querySelectorAll('#nav a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s);
    });
  }

  /* Count-up */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count');
    if (reduce || !('IntersectionObserver' in window)) return;
    el.textContent = '0';
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1000, 1);
        el.textContent = Math.round(end * p);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
    o.observe(el);
  });

  /* Process tabs */
  var tabs = [].slice.call(document.querySelectorAll('[role="tab"]'));
  function pick(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick((i + tabs.length - 1) % tabs.length, true); }
    });
  });

  /* Sample alert queue (illustrative) */
  var data = [
    ['High', 'Suspicious sign-in from a new country', 'Investigating'],
    ['Med', 'Phishing email reported by a user', 'Triaged'],
    ['High', 'Malicious attachment detonated in sandbox', 'Contained'],
    ['Low', 'Detection rule tuned to cut false positives', 'Closed'],
    ['Med', 'Suspicious process found on an endpoint', 'Investigating'],
    ['Low', 'Malicious domain blocked at the gateway', 'Closed']
  ];
  var feed = document.getElementById('feed'), n = 0;
  function row() {
    var d = data[n++ % data.length], li = document.createElement('li');
    var a = document.createElement('span'); a.className = 'sev ' + d[0]; a.textContent = d[0];
    var b = document.createElement('span'); b.textContent = d[1];
    var c = document.createElement('span'); c.className = 'st'; c.textContent = d[2];
    li.appendChild(a); li.appendChild(b); li.appendChild(c);
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 4) feed.removeChild(feed.lastChild);
  }
  for (var k = 0; k < 4; k++) row();
  if (!reduce) setInterval(row, 2800);

  /* Copy email */
  var cp = document.getElementById('copy'), st = document.getElementById('copy-status');
  function say(m) { st.textContent = m; setTimeout(function () { st.textContent = ''; }, 2500); }
  cp.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText('alokbaral108@gmail.com').then(
        function () { say('Email copied.'); },
        function () { say('Could not copy. Please copy it manually.'); });
    } else { say('Copy is not supported here. Please copy it manually.'); }
  });
})();
