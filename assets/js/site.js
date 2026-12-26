/* ============================================================
   Rintu Chowdory — dashboard interactions
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- nav shadow ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (nav) nav.classList.toggle('stuck', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- cursor glow ---------- */
  var glow = document.getElementById('glow');
  if (glow && !reduced && window.matchMedia('(pointer:fine)').matches) {
    var gx = 0, gy = 0, cx = 0, cy = 0, raf = null;
    var tick = function () {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.left = cx + 'px';
      glow.style.top = cy + 'px';
      if (Math.abs(gx - cx) > 0.4 || Math.abs(gy - cy) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    };
    window.addEventListener('mousemove', function (e) {
      gx = e.clientX; gy = e.clientY;
      glow.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    window.addEventListener('mouseout', function () { glow.style.opacity = '0'; });
  }

  /* ---------- starfield ---------- */
  var canvas = document.getElementById('stars');
  if (canvas && !reduced) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;

    var resize = function () {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(150, Math.round((w * h) / 14000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.4 + 0.3,
          a: Math.random() * 0.5 + 0.15,
          s: Math.random() * 0.06 + 0.015,
          p: Math.random() * Math.PI * 2
        });
      }
    };

    var draw = function (t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        st.y -= st.s;
        if (st.y < -4) { st.y = h + 4; st.x = Math.random() * w; }
        var alpha = st.a * (0.55 + 0.45 * Math.sin(t * 0.001 + st.p));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(190, 235, 240, ' + alpha.toFixed(3) + ')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  /* ---------- typing ---------- */
  var typed = document.getElementById('typed');
  if (typed) {
    var roles = [
      'DevOps & Cloud Engineer',
      'CI/CD automation with GitHub Actions',
      'Containers, images, repeatable deploys',
      'AI governance & internal audit',
      'Full-stack product builder'
    ];
    if (reduced) {
      typed.textContent = roles[0];
    } else {
      var ri = 0, ci = 0, deleting = false;
      var loop = function () {
        var word = roles[ri];
        ci += deleting ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        var delay = deleting ? 34 : 62;
        if (!deleting && ci === word.length) {
          delay = 1900;
          deleting = true;
        } else if (deleting && ci === 0) {
          deleting = false;
          ri = (ri + 1) % roles.length;
          delay = 340;
        }
        setTimeout(loop, delay);
      };
      setTimeout(loop, 500);
    }
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var siblings = Array.prototype.slice.call(el.parentNode.children);
          var idx = siblings.indexOf(el);
          el.style.transitionDelay = Math.min(idx, 6) * 70 + 'ms';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Safety net: never leave content invisible if the observer misses it.
  setTimeout(function () {
    reveals.forEach(function (el) { el.classList.add('in'); });
    animateBars();
  }, 2600);

  /* ---------- language bars ---------- */
  var langPanel = document.getElementById('langList');
  var animateBars = function () {
    document.querySelectorAll('.lang-fill').forEach(function (fill) {
      fill.style.width = (fill.getAttribute('data-pct') || 0) + '%';
    });
  };
  if (langPanel && 'IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateBars(); bio.disconnect(); }
      });
    }, { threshold: 0.3 });
    bio.observe(langPanel);
  } else {
    animateBars();
  }

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  var runCounter = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduced) { el.textContent = target.toLocaleString('en-US'); return; }
    var start = performance.now();
    var dur = 1500;
    var step = function (now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- live GitHub data ---------- */
  var USER = 'rintuchowdory';
  var setNum = function (key, value) {
    var el = document.querySelector('[data-src="' + key + '"]');
    if (!el) return;
    el.setAttribute('data-count', value);
    el.textContent = value.toLocaleString('en-US');
  };

  var renderLangs = function (counts) {
    var total = 0;
    Object.keys(counts).forEach(function (k) { total += counts[k]; });
    if (!total) return;
    var entries = Object.keys(counts)
      .map(function (k) { return [k, counts[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .slice(0, 5);
    if (entries.length < 5) return;

    var host = document.getElementById('langList');
    if (!host) return;
    var html = '';
    var rest = 0;
    entries.forEach(function (pair, i) {
      if (i === 4) {
        rest = total - entries.slice(0, 4).reduce(function (s, p) { return s + p[1]; }, 0);
        var pct4 = Math.round((rest / total) * 100);
        html += '<div class="lang-row"><div class="lang-top"><span>Other</span><span class="pct">' + pct4 + '%</span></div><div class="lang-track"><div class="lang-fill" data-pct="' + pct4 + '"></div></div></div>';
      } else {
        var pct = Math.round((pair[1] / total) * 100);
        html += '<div class="lang-row"><div class="lang-top"><span>' + pair[0] + '</span><span class="pct">' + pct + '%</span></div><div class="lang-track"><div class="lang-fill" data-pct="' + pct + '"></div></div></div>';
      }
    });
    host.innerHTML = html;
    setTimeout(animateBars, 120);
  };

  if (window.fetch) {
    fetch('https://api.github.com/users/' + USER)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        if (typeof d.public_repos === 'number') setNum('repos', d.public_repos);
      })
      .catch(function () { /* keep static fallback */ });

    var repoPages = [1, 2];
    var repoRequests = repoPages.map(function (page) {
      return fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&page=' + page + '&sort=updated&type=owner')
        .then(function (r) { return r.ok ? r.json() : []; })
        .catch(function () { return []; });
    });

    Promise.all(repoRequests)
      .then(function (pages) {
        var repos = [];
        pages.forEach(function (list) {
          if (Array.isArray(list)) repos = repos.concat(list);
        });
        if (!repos.length) return;
        var stars = 0, live = 0, langs = {}, names = {};
        repos.forEach(function (repo) {
          if (repo.fork) return;
          stars += repo.stargazers_count || 0;
          if (repo.homepage) live++;
          if (repo.language) {
            langs[repo.language] = (langs[repo.language] || 0) + 1;
            names[repo.language] = true;
          }
        });
        if (stars) setNum('stars', stars);
        if (live) setNum('live', live);
        var langCount = Object.keys(names).length;
        if (langCount) setNum('langs', langCount);
        renderLangs(langs);
      })
      .catch(function () { /* keep static fallback */ });
  }
})();
