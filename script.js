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
})();
