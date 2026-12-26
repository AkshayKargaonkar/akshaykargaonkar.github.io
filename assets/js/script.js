'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Storage can be blocked (private mode), so never let it stop the page
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* not saved */ } },
};

// ------------------------------------------------------------------
// Language (EN / JA)
// Every translatable element carries data-en and data-ja attributes.
// ------------------------------------------------------------------
const isJa = () => document.documentElement.lang === 'ja';

function applyLanguage(lang) {
  for (const el of $$('[data-en]')) {
    const plain = [...el.children].every((child) => child.tagName === 'BR');
    if (plain) el.textContent = (lang === 'ja' && el.dataset.ja) || el.dataset.en;
  }
  for (const el of $$('[data-placeholder-en]')) {
    el.placeholder = (lang === 'ja' && el.dataset.placeholderJa) || el.dataset.placeholderEn;
  }

  // the CV exists in both languages
  const cvFrame = $('iframe[data-src-ja]');
  if (cvFrame) {
    cvFrame.dataset.activeSrc = lang === 'ja' ? cvFrame.dataset.srcJa : cvFrame.dataset.srcEn;
    if (cvFrame.hasAttribute('src')) cvFrame.src = cvFrame.dataset.activeSrc;
  }
  const cvLink = $('#cv-link');
  if (cvLink) cvLink.href = lang === 'ja' ? cvLink.dataset.hrefJa : cvLink.dataset.hrefEn;

  document.documentElement.lang = lang;
  store.set('lang', lang);
}

const langBtn = $('#lang-toggle');
if (langBtn) {
  applyLanguage(store.get('lang') === 'ja' ? 'ja' : 'en');
  langBtn.addEventListener('click', () => applyLanguage(isJa() ? 'en' : 'ja'));
}

// ------------------------------------------------------------------
// Contacts panel (phones and tablets)
// ------------------------------------------------------------------
const sidebar = $('[data-sidebar]');
const sidebarBtn = $('[data-sidebar-btn]');
if (sidebar && sidebarBtn) {
  sidebarBtn.setAttribute('aria-expanded', 'false');
  sidebarBtn.setAttribute('aria-label', 'Contacts');
  sidebarBtn.addEventListener('click', () => {
    sidebarBtn.setAttribute('aria-expanded', String(sidebar.classList.toggle('active')));
  });
}

// ------------------------------------------------------------------
// Video clips: download and play only when they come into view
// ------------------------------------------------------------------
const clips = $$('video[data-clip]');
if (calm || !('IntersectionObserver' in window)) {
  clips.forEach((clip) => { clip.controls = true; });
} else {
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.play().catch(() => { target.controls = true; });
      else target.pause();
    }
  }, { rootMargin: '150px 0px' });
  clips.forEach((clip) => watcher.observe(clip));
}

// ------------------------------------------------------------------
// Detail window for the journey and certification cards
// ------------------------------------------------------------------
const modal = $('[data-modal-container]');
if (modal) {
  const overlay = $('[data-overlay]');
  const closeBtn = $('[data-modal-close-btn]');
  const modalImg = $('[data-modal-img]');
  let opener = null;

  const setOpen = (open) => {
    modal.classList.toggle('active', open);
    overlay.classList.toggle('active', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus({ preventScroll: true });
    else if (opener) opener.focus({ preventScroll: true });
  };

  for (const card of $$('[data-testimonials-item]')) {
    const show = () => {
      const picture = $('[data-testimonials-avatar]', card);
      modalImg.removeAttribute('srcset');
      modalImg.src = picture.currentSrc || picture.src;
      modalImg.alt = picture.alt;
      $('[data-modal-title]').innerHTML = $('[data-testimonials-title]', card).innerHTML;
      $('[data-modal-text]').innerHTML = $('[data-testimonials-text]', card).innerHTML;
      opener = card;
      setOpen(true);
    };
    card.addEventListener('click', show);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(); }
    });
  }

  closeBtn.addEventListener('click', () => setOpen(false));
  overlay.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('active')) return;
    if (event.key === 'Escape') setOpen(false);
    if (event.key === 'Tab') { event.preventDefault(); closeBtn.focus(); }
  });
}

// ------------------------------------------------------------------
// Project filters: buttons on large screens, a dropdown on small ones
// ------------------------------------------------------------------
const select = $('[data-select]');
if (select) {
  const value = $('[data-select-value]');
  const buttons = $$('[data-filter-btn]');

  const filter = (source) => {
    const wanted = source.dataset.filter;
    for (const item of $$('[data-filter-item][data-category]')) {
      if (item.closest('[data-page="projects"]')) {
        item.classList.toggle('active', wanted === 'all' || wanted === item.dataset.category);
      }
    }
    buttons.forEach((btn) => btn.classList.toggle('active', btn.dataset.filter === wanted));
    value.dataset.en = source.dataset.en;
    value.dataset.ja = source.dataset.ja;
    value.textContent = isJa() ? source.dataset.ja : source.dataset.en;
  };

  const setMenu = (open) => {
    select.classList.toggle('active', open);
    select.setAttribute('aria-expanded', String(open));
  };
  setMenu(false);
  select.addEventListener('click', () => setMenu(!select.classList.contains('active')));
  document.addEventListener('click', (event) => { if (!event.target.closest('.filter-select-box')) setMenu(false); });
  buttons.forEach((btn) => btn.addEventListener('click', () => filter(btn)));
  $$('[data-select-item]').forEach((btn) => btn.addEventListener('click', () => { filter(btn); setMenu(false); }));
}

// ------------------------------------------------------------------
// Tabs. Each tab has its own address (#projects), so links can be shared
// and the browser's Back button moves between tabs.
// ------------------------------------------------------------------
const pages = $$('[data-page]');
if (pages.length > 1) {
  const links = $$('button[data-nav-link]');
  const nameOf = (link) => link.dataset.en.toLowerCase();

  const showPage = (name) => {
    for (const page of pages) page.classList.toggle('active', page.dataset.page === name);
    for (const link of links) {
      const current = nameOf(link) === name;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    // PDFs, the map and the Instagram feed load when their tab first opens
    const frame = $(`[data-page="${name}"] iframe[data-src]`);
    if (frame && !frame.hasAttribute('src')) frame.src = frame.dataset.activeSrc || frame.dataset.src;
  };

  const route = () => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash || pages.some((page) => page.dataset.page === hash)) {
      showPage(hash || 'about');
      window.scrollTo(0, 0);
      return;
    }
    // a link to a section inside a tab, such as #ozone-generator
    const target = document.getElementById(hash);
    const page = target && target.closest('[data-page]');
    if (page) {
      showPage(page.dataset.page);
      target.scrollIntoView();
    }
  };

  links.forEach((link) => link.addEventListener('click', () => {
    if (location.hash.slice(1) === nameOf(link)) window.scrollTo(0, 0);
    else location.hash = nameOf(link);
  }));
  window.addEventListener('hashchange', route);
  route();
}

// ------------------------------------------------------------------
// Contact form: sends in place, and falls back to a normal submit
// ------------------------------------------------------------------
const form = $('[data-form]');
if (form) {
  const status = $('[data-form-status]');
  const button = $('[data-form-btn]');
  const say = (en, ja) => { status.textContent = isJa() ? ja : en; };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    say('Sending…', '送信中…');
    try {
      const reply = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!reply.ok) throw new Error(String(reply.status));
      form.reset();
      say('Thank you. Your message has been sent.', '送信しました。ありがとうございます。');
    } catch {
      say('That didn’t send. Please try again, or email me directly.', '送信できませんでした。もう一度お試しいただくか、メールでご連絡ください。');
    }
    button.disabled = false;
  });
}

// ------------------------------------------------------------------
// Footer: last update and visit counter (home page only)
// ------------------------------------------------------------------
const lastUpdated = $('#last-updated');
if (lastUpdated) {
  lastUpdated.textContent = new Date(document.lastModified).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

async function countVisit(output) {
  const base = 'https://www.gstatic.com/firebasejs/9.17.2/';
  const [{ initializeApp }, { getDatabase, ref, onValue, runTransaction }, { getAuth, signInAnonymously, onAuthStateChanged }] = await Promise.all([
    import(`${base}firebase-app.js`), import(`${base}firebase-database.js`), import(`${base}firebase-auth.js`),
  ]);
  const app = initializeApp({
    apiKey: "AIzaSyAwwHXb-pxsnioCe-OpxnL_QD7W2VugesM",
    authDomain: "page-visits-counter.firebaseapp.com",
    databaseURL: "https://page-visits-counter-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "page-visits-counter",
    storageBucket: "page-visits-counter.firebasestorage.app",
    messagingSenderId: "233814066051",
    appId: "1:233814066051:web:3c14bebd5901723f6cacb6",
  });
  const auth = getAuth(app);
  onAuthStateChanged(auth, (user) => {
    if (!user) return;
    const visits = ref(getDatabase(app), 'pageVisits');
    runTransaction(visits, (current) => (current || 0) + 1);
    onValue(visits, (snapshot) => { output.textContent = snapshot.val() || 0; });
  });
  await signInAnonymously(auth);
}

// The counter is the heaviest script on the page, so it waits until everything else is done
const pageVisits = $('#page-visits');
if (pageVisits) {
  const start = () => countVisit(pageVisits).catch(() => { pageVisits.textContent = '–'; });
  window.addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 1500)));
}
