// ============================================================
// MOJA VAKTIJA — Main JS  |  GitHub Pages ready
// ============================================================

// ── Helpers ───────────────────────────────────────────────────
function resolvePath(rel) {
  return window.location.href.replace(/\/[^/]*(\?.*)?$/, '/') + rel;
}

// ── Language ──────────────────────────────────────────────────
let lang = localStorage.getItem('vaktija_lang') || 'sr';

function t(k) {
  return (TR[lang] && TR[lang][k]) ? TR[lang][k] : (TR.sr[k] || k);
}

function setLang(l) {
  lang = l;
  localStorage.setItem('vaktija_lang', l);
  applyLang();
  updateLangBtns();
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    const a = el.getAttribute('data-i18n-attr');
    if (a) el.setAttribute(a, t(k));
    else   el.textContent = t(k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-ph'));
  });
  if (typeof renderTable === 'function') renderTable();
}

function updateLangBtns() {
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
}

// ── Active Nav ─────────────────────────────────────────────────
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    const match = a.getAttribute('data-name');
    const href  = a.getAttribute('href') || '';
    const active = href.includes(match) && (
      page.includes(match) ||
      (match === 'home' && (page === 'home.html' || page === '')) ||
      (match === 'landing' && page === 'index.html')
    );
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
  });
}

// ── Hamburger menu ─────────────────────────────────────────────
function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.getElementById('links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => links.classList.toggle('open'));
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
    }
  });
}

// ── Prayer Times ───────────────────────────────────────────────
const API = 'https://vebdizajn-4.onrender.com/api/vebdizajn/vreme-za-molitvu';

const PRAYERS = [
  { key: 'zora',     n: 'p_fajr',    s: 'p_fajr_s'    },
  { key: 'izlazak',  n: 'p_sunrise', s: 'p_sunrise_s'  },
  { key: 'podne',    n: 'p_dhuhr',   s: 'p_dhuhr_s'    },
  { key: 'ikindija', n: 'p_asr',     s: 'p_asr_s'      },
  { key: 'aksam',    n: 'p_maghrib', s: 'p_maghrib_s'  },
  { key: 'jacija',   n: 'p_isha',    s: 'p_isha_s'     },
];

let prayerData = null;
let currentCity = 'Beograd';

function nowMinutes() {
  const n = new Date(); return n.getHours() * 60 + n.getMinutes();
}

function currentPrayerIdx(data) {
  const now = nowMinutes();
  let idx = -1;
  PRAYERS.forEach((p, i) => {
    const [h, m] = (data[p.key] || '00:00').split(':').map(Number);
    if (now >= h * 60 + m) idx = i;
  });
  return idx;
}

function renderTable() {
  if (!prayerData) return;
  const tbody = document.getElementById('prayer-tbody');
  if (!tbody) return;
  const idx = currentPrayerIdx(prayerData);
  tbody.innerHTML = PRAYERS.map((p, i) => `
    <tr class="${i === idx ? 'now-row' : ''}">
      <td>${t(p.n)}<span class="sub-name">${t(p.s)}</span></td>
      <td>${prayerData[p.key] || '--:--'}</td>
    </tr>`).join('');

  const $ = id => document.getElementById(id);
  const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };

  set('city-heading', currentCity.toUpperCase());
  set('th-name',  t('home_col_name'));
  set('th-time',  t('home_col_time'));
  set('lbl-midnight',  t('home_midnight'));
  set('val-midnight',  prayerData.ponoc || '--:--');
  set('lbl-lastthird', t('home_lastthird'));
  set('val-lastthird', prayerData.zadnja_trecina || '--:--');

  const dateEl = $('prayer-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString(
      lang === 'sr' ? 'sr-RS' : 'en-GB',
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    );
  }
}

async function loadPrayers(city) {
  currentCity = city;
  const box = document.getElementById('prayer-container');
  if (!box) return;

  box.innerHTML = `<div class="loading-box"><div class="spinner"></div><p>${t('home_loading')}</p></div>`;

  try {
    // Try direct first, then CORS proxy fallback
    let data;
    try {
      const r = await fetch(`${API}?lokacija=${encodeURIComponent(city)}`, { mode: 'cors' });
      if (r.ok) data = await r.json();
    } catch (_) {}

    if (!data) {
      const proxy = 'https://corsproxy.io/?' + encodeURIComponent(`${API}?lokacija=${encodeURIComponent(city)}`);
      const r = await fetch(proxy);
      if (r.ok) data = await r.json();
    }

    if (!data) throw new Error('No data');
    prayerData = data;
    box.innerHTML = buildTableHTML();
    renderTable();
  } catch (e) {
    box.innerHTML = `
      <div class="loading-box">
        <p style="color:var(--terracotta);margin-bottom:12px;">${t('home_error')}</p>
        <button class="btn-outline-terra" onclick="loadPrayers('${city}')">Retry</button>
      </div>`;
  }
}

function buildTableHTML() {
  return `
    <div class="card-vaktija prayer-card fade-in">
      <h2 id="city-heading"></h2>
      <p style="padding:8px 24px 0;font-size:.75rem;color:var(--text-green);font-family:'Raleway',sans-serif;font-weight:600;">
        <span id="prayer-date"></span>
      </p>
      <table class="prayer-table">
        <thead><tr><th id="th-name"></th><th id="th-time"></th></tr></thead>
        <tbody id="prayer-tbody"></tbody>
      </table>
    </div>
    <div class="extra-row">
      <div class="extra-card fade-in">
        <div class="el" id="lbl-midnight"></div>
        <div class="ev" id="val-midnight">--:--</div>
      </div>
      <div class="extra-card fade-in">
        <div class="el" id="lbl-lastthird"></div>
        <div class="ev" id="val-lastthird">--:--</div>
      </div>
    </div>`;
}

function initCitySelector() {
  const sel = document.getElementById('city-select');
  if (!sel) return;
  sel.addEventListener('change', () => loadPrayers(sel.value));
  loadPrayers(sel.value || 'Beograd');
}

// ── Contact Form Validation ────────────────────────────────────
const REGEX = {
  name:  /^[A-Za-zÀ-ÖØ-öø-žА-Яа-яЂ-џ\s]{2,}$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  msg:   /^[\s\S]{10,}$/,
};

function validateField(id, rx, errKey) {
  const inp = document.getElementById(id);
  const err = document.getElementById(id + '-err');
  if (!inp || !err) return true;
  const ok = rx.test(inp.value.trim());
  inp.classList.toggle('is-invalid', !ok);
  err.textContent = t(errKey);
  err.classList.toggle('show', !ok);
  return ok;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = [
    ['contact-name',  REGEX.name,  'contact_e_name'],
    ['contact-email', REGEX.email, 'contact_e_email'],
    ['contact-msg',   REGEX.msg,   'contact_e_msg'],
  ];

  fields.forEach(([id, rx, key]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('blur', () => validateField(id, rx, key));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = fields.every(([id, rx, key]) => validateField(id, rx, key));
    if (ok) window.location.href = 'success.html';
  });
}

// ── SHA-256 hashing ───────────────────────────────────────────
async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

// ── Login ─────────────────────────────────────────────────────
async function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;

  let users = [];
  try {
    const r = await fetch(resolvePath('data/users.json'));
    if (r.ok) users = await r.json();
  } catch (e) { console.warn('users.json not loaded', e); }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const username = document.getElementById('login-user').value.trim();
    const password = document.getElementById('login-pass').value;
    const errEl    = document.getElementById('login-error');
    const hashed   = await sha256(password);
    const found    = users.find(u => u.username === username && u.password === hashed);

    if (found) {
      sessionStorage.setItem('vaktija_logged', username);
      window.location.href = 'home.html';
    } else {
      errEl.textContent = t('login_err');
      errEl.classList.add('show');
      form.style.animation = 'shake 0.4s ease';
      setTimeout(() => form.style.animation = '', 400);
    }
  });
}

// ── Sign out ──────────────────────────────────────────────────
function initSignOut() {
  const link = document.getElementById('signout-link');
  if (!link) return;
  link.addEventListener('click', e => {
    e.preventDefault();
    sessionStorage.removeItem('vaktija_logged');
    window.location.href = 'index.html';
  });
}

// ── Zikr counters ─────────────────────────────────────────────
function initZikrCounters() {
  document.querySelectorAll('.counter-box').forEach(box => {
    let n = 0;
    const num   = box.querySelector('.counter-num');
    const btnC  = box.querySelector('.btn-count');
    const btnR  = box.querySelector('.btn-reset');
    if (!num) return;
    if (btnC) btnC.addEventListener('click', () => {
      num.textContent = ++n;
      num.style.animation = 'none';
      setTimeout(() => num.style.animation = 'pop 0.2s ease', 10);
    });
    if (btnR) btnR.addEventListener('click', () => { n = 0; num.textContent = 0; });
  });
}

// ── Boot ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Language buttons
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.addEventListener('click', () => setLang(b.dataset.lang));
  });

  setActiveNav();
  updateLangBtns();
  applyLang();
  initHamburger();
  initCitySelector();
  initContactForm();
  initLogin();
  initSignOut();
  initZikrCounters();
});
