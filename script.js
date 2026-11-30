(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* ---------- Toast notification ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(label || 'Copied to clipboard');
    } catch {
      showToast('Copy failed — please copy manually');
    }
  }

  /* ---------- One-click email copy ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      if (value) copyText(value, `Copied ${value}`);
    });
  });

  /* ---------- Collapsible News ---------- */
  const newsToggle = document.getElementById('news-toggle');
  const extraNews = document.querySelectorAll('.news-extra');

  if (newsToggle && extraNews.length) {
    const labelSpan = newsToggle.querySelector('span');
    newsToggle.addEventListener('click', () => {
      const expanded = newsToggle.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      newsToggle.setAttribute('aria-expanded', String(next));
      extraNews.forEach((item) => {
        item.hidden = !next;
      });
      if (labelSpan) {
        labelSpan.textContent = next
          ? 'Show fewer news'
          : `Show earlier news (${extraNews.length})`;
      }
    });
  }

  /* ---------- Publication category filter ---------- */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const pubItems = document.querySelectorAll('.pub-item');

  function applyFilter(category) {
    filterTabs.forEach((tab) => {
      const active = tab.getAttribute('data-filter') === category;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    pubItems.forEach((item) => {
      const itemCat = item.getAttribute('data-category');
      const show = category === 'all' || itemCat === category;
      item.classList.toggle('is-hidden', !show);
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyFilter(tab.getAttribute('data-filter') || 'all');
    });
  });

  // If user clicks an anchor pointing to a hidden paper, reset filter to All
  document.querySelectorAll('a[href^="#pub-"]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl && targetEl.classList.contains('is-hidden')) {
        applyFilter('all');
      }
    });
  });

  /* ---------- BibTeX toggle (exclusive accordion + click outside to close) & copy ---------- */
  const bibtexToggles = Array.from(document.querySelectorAll('.bibtex-toggle'));

  function closeAllBibtex(exceptBtn) {
    bibtexToggles.forEach((toggle) => {
      if (toggle === exceptBtn) return;
      toggle.setAttribute('aria-expanded', 'false');
      const box = toggle.closest('.pub-body')?.querySelector('.bibtex-box');
      if (box) box.hidden = true;
    });
  }

  bibtexToggles.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const pubBody = btn.closest('.pub-body');
      const box = pubBody && pubBody.querySelector('.bibtex-box');
      if (!box) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      closeAllBibtex(btn);
      btn.setAttribute('aria-expanded', String(!expanded));
      box.hidden = expanded;
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.bibtex-box') && !event.target.closest('.bibtex-toggle')) {
      closeAllBibtex(null);
    }
  });

  document.querySelectorAll('.bibtex-copy-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const code = btn.closest('.bibtex-box')?.querySelector('code');
      if (!code) return;
      copyText(code.textContent.trim(), 'BibTeX copied');
      const original = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    });
  });

  /* ---------- Framework Thumbnail Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  let lastFocused = null;

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg || !lightboxTitle) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.src = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('.pub-thumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const title = btn.getAttribute('data-lightbox-title') || '';
      if (src) openLightbox(src, title);
    });
  });

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeLightbox();
      closeAllBibtex(null);
    }
  });

  /* ---------- Brand Avatar Random Greeting ---------- */
  const avatarWrap = document.querySelector('.brand-avatar-wrap');
  const greetingEl = document.getElementById('brand-greeting');
  const brandLink = document.querySelector('.brand');

  if (avatarWrap && greetingEl) {
    const greetings = [
      'Hi there! :)',
      'Welcome to my page ✦',
      'Nice to meet you ~',
      '你好呀 ~',
      'Happy exploring!',
      'Stay curious ✦',
      'Have a lovely day :)',
      'Open to research chats!',
      'Hello from Yiyan ~'
    ];
    let lastGreetingIdx = -1;
    let hideTimer = null;

    function pickGreeting() {
      let idx = Math.floor(Math.random() * greetings.length);
      if (idx === lastGreetingIdx) {
        idx = (idx + 1) % greetings.length;
      }
      lastGreetingIdx = idx;
      return greetings[idx];
    }

    function showGreeting(autoHideMs) {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      greetingEl.textContent = pickGreeting();
      avatarWrap.classList.add('is-greeting');
      if (autoHideMs) {
        hideTimer = setTimeout(() => {
          avatarWrap.classList.remove('is-greeting');
        }, autoHideMs);
      }
    }

    function hideGreeting() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      avatarWrap.classList.remove('is-greeting');
    }

    avatarWrap.addEventListener('mouseenter', () => showGreeting(0));
    avatarWrap.addEventListener('mouseleave', hideGreeting);

    if (brandLink) {
      brandLink.addEventListener('focus', () => showGreeting(0));
      brandLink.addEventListener('blur', hideGreeting);
      brandLink.addEventListener('click', () => showGreeting(2000));
    }

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.brand')) {
        hideGreeting();
      }
    });
  }

  /* ---------- Active Nav Highlight ---------- */
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  const sectionIds = navLinks.map((a) => a.getAttribute('href')?.slice(1)).filter(Boolean);
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  /* ---------- Dynamic Ocean Tide & Seafoam Footer ---------- */
  const footerEl = document.getElementById('site-footer');
  const tideCanvas = document.getElementById('footer-tide-canvas');

  if (footerEl && tideCanvas && tideCanvas.getContext) {
    const ctx = tideCanvas.getContext('2d');
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let startTime = performance.now();

    // Subtle pointer wake state
    let pointerX = -9999;
    let pointerStrength = 0;
    let targetStrength = 0;

    // Pre-seeded delicate seafoam droplets along the shoreline
    const foamDots = Array.from({ length: 46 }, (_, i) => ({
      u: (i + 0.5) / 46 + (Math.sin(i * 12.9898) * 0.5) / 46,
      offset: 2 + ((i * 7) % 13),
      radius: 0.9 + ((i * 13) % 10) * 0.14,
      phase: i * 1.37,
      speed: 0.7 + ((i * 5) % 9) * 0.08
    }));

    // Subtle water-surface sunlight glints
    const glints = Array.from({ length: 14 }, (_, i) => ({
      u: ((i * 0.073 + 0.04) % 0.92) + 0.04,
      yOffset: 24 + ((i * 19) % 58),
      len: 18 + ((i * 11) % 34),
      phase: i * 1.9
    }));

    function resize() {
      const rect = footerEl.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      tideCanvas.width = Math.round(width * dpr);
      tideCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) {
        drawFrame(2.4);
      }
    }

    // Asymmetric tidal breathing curve: smooth rush up, gentle linger, calm recede
    function tideCurve(t, freq, phase) {
      const a = t * freq + phase;
      return Math.sin(a) + 0.24 * Math.sin(2 * a - 0.55);
    }

    function waveY(x, t, cfg) {
      const nx = x / Math.max(width, 640);
      const tide = tideCurve(t, cfg.tideFreq, cfg.tidePhase) * cfg.tideAmp;
      const w1 = Math.sin(nx * Math.PI * 2 * cfg.k1 + t * cfg.s1 + cfg.p1) * cfg.a1;
      const w2 = Math.sin(nx * Math.PI * 2 * cfg.k2 - t * cfg.s2 + cfg.p2) * cfg.a2;
      const w3 = Math.sin(nx * Math.PI * 2 * cfg.k3 + t * cfg.s3 + cfg.p3) * cfg.a3;
      let wake = 0;
      if (pointerStrength > 0.005) {
        const dist = (x - pointerX) / 140;
        wake = Math.exp(-dist * dist) * Math.sin(t * 2.8 - Math.abs(dist) * 3.2) * 3.8 * pointerStrength;
      }
      return cfg.baseY - tide + w1 + w2 + w3 + wake;
    }

    function fillWaveLayer(t, cfg, fillStyle) {
      const step = width > 900 ? 10 : 8;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += step) {
        ctx.lineTo(x, waveY(x, t, cfg));
      }
      ctx.lineTo(width, waveY(width, t, cfg));
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }

    function strokeFoamCrest(t, cfg, alpha, lineWidth, yShift) {
      const step = width > 900 ? 10 : 8;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const y = waveY(x, t, cfg) + yShift;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(width, waveY(width, t, cfg) + yShift);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    function drawFrame(t) {
      ctx.clearRect(0, 0, width, height);

      // Ease pointer ripple
      pointerStrength += (targetStrength - pointerStrength) * 0.06;

      // 1. Retreating wet-shoreline veil (lags behind front swash for natural ebb mark)
      const veilCfg = {
        baseY: 42,
        tideFreq: 0.62,
        tidePhase: -0.58,
        tideAmp: 14,
        k1: 1.4, s1: 0.42, p1: 0.3, a1: 5.5,
        k2: 2.9, s2: 0.62, p2: 1.7, a2: 2.6,
        k3: 5.2, s3: 0.9, p3: 0.8, a3: 1.1
      };
      const veilGrad = ctx.createLinearGradient(0, 14, 0, 120);
      veilGrad.addColorStop(0, 'rgba(180, 204, 210, 0.18)');
      veilGrad.addColorStop(0.55, 'rgba(216, 234, 245, 0.14)');
      veilGrad.addColorStop(1, 'rgba(238, 245, 250, 0)');
      fillWaveLayer(t, veilCfg, veilGrad);

      // 2. Distant misty mint-blue swell
      const backCfg = {
        baseY: 50,
        tideFreq: 0.56,
        tidePhase: 1.15,
        tideAmp: 10,
        k1: 1.6, s1: 0.55, p1: 1.1, a1: 6.5,
        k2: 3.1, s2: 0.78, p2: 2.4, a2: 3.0,
        k3: 5.8, s3: 1.1, p3: 0.5, a3: 1.2
      };
      const backGrad = ctx.createLinearGradient(0, 26, 0, height);
      backGrad.addColorStop(0, 'rgba(180, 204, 210, 0.34)');
      backGrad.addColorStop(0.32, 'rgba(209, 228, 241, 0.36)');
      backGrad.addColorStop(1, 'rgba(229, 240, 249, 0.45)');
      fillWaveLayer(t, backCfg, backGrad);
      strokeFoamCrest(t, backCfg, 0.42, 1.4, 0.5);

      // 3. Mid hydrangea sky-blue rolling tide
      const midCfg = {
        baseY: 60,
        tideFreq: 0.62,
        tidePhase: 0.35,
        tideAmp: 13,
        k1: 1.85, s1: -0.68, p1: 2.2, a1: 6.8,
        k2: 3.6, s2: 0.92, p2: 0.6, a2: 3.2,
        k3: 6.4, s3: -1.25, p3: 2.9, a3: 1.3
      };
      const midGrad = ctx.createLinearGradient(0, 34, 0, height);
      midGrad.addColorStop(0, 'rgba(121, 163, 206, 0.25)');
      midGrad.addColorStop(0.28, 'rgba(196, 221, 241, 0.48)');
      midGrad.addColorStop(1, 'rgba(226, 239, 249, 0.72)');
      fillWaveLayer(t, midCfg, midGrad);
      strokeFoamCrest(t, midCfg, 0.6, 1.6, 0.5);

      // 4. Primary front swash wave (true ebb & flow + seafoam lace)
      const frontCfg = {
        baseY: 72,
        tideFreq: 0.62,
        tidePhase: 0,
        tideAmp: 17,
        k1: 1.5, s1: 0.74, p1: 0.4, a1: 6.2,
        k2: 3.2, s2: 1.05, p2: 2.1, a2: 3.0,
        k3: 6.2, s3: 1.48, p3: 1.2, a3: 1.3
      };
      const frontGrad = ctx.createLinearGradient(0, 44, 0, height);
      frontGrad.addColorStop(0, 'rgba(225, 239, 249, 0.92)');
      frontGrad.addColorStop(0.22, '#e8f2fa');
      frontGrad.addColorStop(1, '#dcebf6');
      fillWaveLayer(t, frontCfg, frontGrad);

      // Surge intensity: blossoms with extra foam when tide glides upward
      const tideHeight = (tideCurve(t, frontCfg.tideFreq, frontCfg.tidePhase) + 1.25) / 2.5;
      const foamBoost = 0.55 + 0.45 * Math.max(0, Math.min(1, tideHeight));

      // Primary crisp luminous white foam edge
      strokeFoamCrest(t, frontCfg, 0.88 * foamBoost, 2.3, 0.4);

      // Secondary broken lacy foam ribbon trailing behind the front crest
      ctx.save();
      ctx.setLineDash([16, 10, 6, 14, 24, 12]);
      ctx.lineDashOffset = -t * 14;
      strokeFoamCrest(t, frontCfg, 0.46 * foamBoost, 1.35, 6.5);
      ctx.setLineDash([8, 16, 4, 20]);
      ctx.lineDashOffset = t * 10;
      strokeFoamCrest(t, frontCfg, 0.3 * foamBoost, 1.05, 13);
      ctx.restore();

      // Delicate drifting seafoam droplets & pixel-fine spray beads along the breaking crest
      for (let i = 0; i < foamDots.length; i += 1) {
        const d = foamDots[i];
        const x = ((d.u + Math.sin(t * 0.22 + d.phase) * 0.012) * width + width) % width;
        const crestY = waveY(x, t, frontCfg);
        const bob = Math.sin(t * d.speed + d.phase) * 2.2;
        const y = crestY + d.offset + bob - (1 - tideHeight) * 2.5;
        const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * (d.speed * 1.3) + d.phase));
        const alpha = 0.58 * foamBoost * twinkle;
        ctx.beginPath();
        ctx.arc(x, y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Soft sunlit water glints beneath the wave line
      ctx.lineCap = 'round';
      for (let i = 0; i < glints.length; i += 1) {
        const g = glints[i];
        const x = g.u * width + Math.sin(t * 0.35 + g.phase) * 14;
        const y = waveY(x, t, frontCfg) + g.yOffset;
        if (y > height - 12) continue;
        const shimmer = 0.5 + 0.5 * Math.sin(t * 1.1 + g.phase);
        const alpha = 0.22 * shimmer;
        ctx.beginPath();
        ctx.moveTo(x - g.len * 0.5, y);
        ctx.lineTo(x + g.len * 0.5, y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    function loop(now) {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const elapsed = (now - startTime) * 0.001;
      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (prefersReduced) {
        drawFrame(2.4);
        return;
      }
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    footerEl.addEventListener('pointermove', (event) => {
      const rect = footerEl.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      targetStrength = 1;
    });

    footerEl.addEventListener('pointerleave', () => {
      targetStrength = 0;
    });

    if ('IntersectionObserver' in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) start();
          });
        },
        { rootMargin: '120px 0px' }
      );
      visObs.observe(footerEl);
    }

    if ('ResizeObserver' in window) {
      const resObs = new ResizeObserver(resize);
      resObs.observe(footerEl);
    } else {
      window.addEventListener('resize', resize);
    }

    resize();
    start();
  }

  /* ---------- Click Water Splash Effect (Delicate Blue & White Droplets) ---------- */
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    const splashCanvas = document.createElement('canvas');
    splashCanvas.className = 'click-splash-canvas';
    splashCanvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(splashCanvas);

    const sCtx = splashCanvas.getContext && splashCanvas.getContext('2d');
    if (sCtx) {
      let vw = 0;
      let vh = 0;
      let fxDpr = 1;
      let splashRaf = null;
      const ripples = [];
      const droplets = [];

      const splashPalette = [
        { fill: [92, 147, 202], stroke: null },             // hydrangea sky-blue
        { fill: [68, 122, 178], stroke: null },             // ocean accent blue
        { fill: [152, 192, 214], stroke: null },            // seafoam mist-blue
        { fill: [255, 255, 255], stroke: [104, 152, 198] }, // crisp white drop w/ blue rim
        { fill: [255, 255, 255], stroke: [148, 184, 208] }  // soft white foam bead
      ];

      function resizeSplash() {
        vw = window.innerWidth;
        vh = window.innerHeight;
        fxDpr = Math.min(window.devicePixelRatio || 1, 2);
        splashCanvas.width = Math.round(vw * fxDpr);
        splashCanvas.height = Math.round(vh * fxDpr);
        sCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      }

      function spawnSplash(x, y) {
        const now = performance.now();

        // Delicate, compact concentric water ripples
        ripples.push({
          x,
          y,
          born: now,
          duration: 430,
          r0: 2,
          r1: 18,
          color: [98, 150, 202],
          alpha: 0.45
        });
        ripples.push({
          x,
          y,
          born: now + 50,
          duration: 370,
          r0: 1.5,
          r1: 11,
          color: [164, 198, 216],
          alpha: 0.36
        });

        // 9 tiny blue-and-white water droplets scattering gently
        const count = 9;
        for (let i = 0; i < count; i += 1) {
          const baseAngle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
          const speed = 1.0 + Math.random() * 1.45;
          const style = splashPalette[i % splashPalette.length];
          droplets.push({
            x: x + Math.cos(baseAngle) * (1.2 + Math.random() * 1.5),
            y: y + Math.sin(baseAngle) * (1.2 + Math.random() * 1.5),
            vx: Math.cos(baseAngle) * speed,
            vy: Math.sin(baseAngle) * speed - (0.45 + Math.random() * 0.55),
            radius: style.stroke ? 1.55 + Math.random() * 0.85 : 1.15 + Math.random() * 0.95,
            born: now,
            duration: 360 + Math.random() * 160,
            fill: style.fill,
            stroke: style.stroke
          });
        }

        if (!splashRaf) {
          splashRaf = window.requestAnimationFrame(renderSplash);
        }
      }

      function renderSplash(now) {
        sCtx.clearRect(0, 0, vw, vh);

        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          const rp = ripples[i];
          if (now < rp.born) continue;
          const p = (now - rp.born) / rp.duration;
          if (p >= 1) {
            ripples.splice(i, 1);
            continue;
          }
          const ease = 1 - Math.pow(1 - p, 3);
          const r = rp.r0 + (rp.r1 - rp.r0) * ease;
          const alpha = rp.alpha * (1 - p);
          sCtx.beginPath();
          sCtx.arc(rp.x, rp.y, r, 0, Math.PI * 2);
          sCtx.strokeStyle = `rgba(${rp.color[0]}, ${rp.color[1]}, ${rp.color[2]}, ${alpha.toFixed(3)})`;
          sCtx.lineWidth = Math.max(0.45, 1.15 * (1 - p * 0.6));
          sCtx.stroke();
        }

        for (let i = droplets.length - 1; i >= 0; i -= 1) {
          const d = droplets[i];
          const p = (now - d.born) / d.duration;
          if (p >= 1) {
            droplets.splice(i, 1);
            continue;
          }

          d.vx *= 0.94;
          d.vy = d.vy * 0.94 + 0.065;
          d.x += d.vx;
          d.y += d.vy;

          const alpha = (1 - Math.pow(p, 1.7)) * 0.88;
          const r = d.radius * (1 - p * 0.38);

          const speed = Math.hypot(d.vx, d.vy);
          const stretch = Math.min(1.42, 1 + speed * 0.12);
          const angle = Math.atan2(d.vy, d.vx);

          sCtx.save();
          sCtx.translate(d.x, d.y);
          sCtx.rotate(angle);
          sCtx.scale(stretch, 1 / Math.sqrt(stretch));
          sCtx.beginPath();
          sCtx.arc(0, 0, Math.max(0.45, r), 0, Math.PI * 2);
          sCtx.fillStyle = `rgba(${d.fill[0]}, ${d.fill[1]}, ${d.fill[2]}, ${alpha.toFixed(3)})`;
          sCtx.fill();
          if (d.stroke) {
            sCtx.strokeStyle = `rgba(${d.stroke[0]}, ${d.stroke[1]}, ${d.stroke[2]}, ${(alpha * 0.8).toFixed(3)})`;
            sCtx.lineWidth = 0.8;
            sCtx.stroke();
          }
          sCtx.restore();
        }

        if (ripples.length > 0 || droplets.length > 0) {
          splashRaf = window.requestAnimationFrame(renderSplash);
        } else {
          splashRaf = null;
        }
      }

      document.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        spawnSplash(event.clientX, event.clientY);
      });

      window.addEventListener('resize', resizeSplash);
      resizeSplash();
    }
  }
})();
