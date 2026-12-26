/* =========================================================
   Dofamin coffee bar — скрипти
   Усе, що можна змінити без правок розмітки, зібрано в CONFIG.
   ========================================================= */
const CONFIG = {
  // Що отримує гість. Змініть на реальну пропозицію закладу.
  offerText: 'Назвіть цей код баристі під час замовлення, щоб отримати знижку.',
  codePrefix: 'DOFAMIN',

  // Додайте, коли будете готові: адреса та графік з'являться на сайті.
  address: '',   // напр. 'вул. Соборна, 10'
  hours: '',     // напр. 'Щодня 08:00–21:00'
  // Посилання на відгуки Google (вставте пряме посилання на сторінку закладу в Google Maps)
  reviewsUrl: '',
  mapUrl: ''     // посилання на Google Maps, якщо потрібно точне місце
};

(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Контакти з CONFIG ---------- */
  if (CONFIG.address) {
    $('#addrText').textContent = CONFIG.address;
    $('#addrRow').hidden = false;
  }
  if (CONFIG.hours) $('#hoursText').textContent = CONFIG.hours;
  if (CONFIG.mapUrl) $('#mapLink').href = CONFIG.mapUrl;
  // Посилання на Google: у кожному відгуку можна вказати своє через data-url="..."
  document.querySelectorAll('[data-gurl]').forEach((a) => {
    const own = a.closest('.review')?.dataset.url;
    if (own) a.href = own; else if (CONFIG.reviewsUrl) a.href = CONFIG.reviewsUrl;
  });
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Мобільне меню ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  const setNav = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  };
  burger.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); burger.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !e.target.closest('#nav, #burger')) setNav(false);
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) setNav(false); });

  /* ---------- Соцмережі: одна кнопка з вибором ---------- */
  const socBtn = $('#socialBtn');
  const socMenu = $('#socialMenu');
  const setSoc = (open) => { socMenu.hidden = !open; socBtn.setAttribute('aria-expanded', String(open)); if (open) setTimeout(() => socMenu.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); };
  socBtn.addEventListener('click', () => setSoc(socMenu.hidden));
  document.addEventListener('click', (e) => { if (!socMenu.hidden && !e.target.closest('#socialPop')) setSoc(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !socMenu.hidden) { setSoc(false); socBtn.focus(); } });
  socMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setSoc(false); });

  /* ---------- Фільтр меню ---------- */
  const tabs = $$('.tab');
  const cards = $$('#menuGrid .card');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = tab.dataset.filter;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
      cards.forEach((c) => {
        const show = f === 'all' || c.dataset.cat === f;
        c.hidden = !show;
        c.classList.remove('is-in');
        if (show) { void c.offsetWidth; c.classList.add('is-in'); }
      });
    });
  });

  /* ---------- FAQ: відкрита лише одна відповідь ---------- */
  const items = $$('.faq__list details');
  items.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Шапка: компактніша після скролу ---------- */
  const header = $('.header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('is-stuck', window.scrollY > 24);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Плавна поява блоків при скролі ----------
     Клас додається скриптом, тож без JS увесь контент одразу видно. */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const targets = $$('.section__head, .adv__photo, .adv__list li, .steps li, .review, .faq__list details, .trust__score, .trust__mention, .real, .contact__lead, .contact__card, .menu__foot, .center, .tabs');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => {
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches('li, .review, details')) : [];
      const i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms');
      el.classList.add('rv');
      io.observe(el);
    });
  }

  /* ---------- Плаваюча кнопка на мобільному ---------- */
  const sticky = $('#stickyCta');
  const hero = $('.hero');
  const contacts = $('#contacts');
  let heroGone = false, contactsIn = false;
  const syncSticky = () => sticky.classList.toggle('is-on', heroGone && !contactsIn);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting; syncSticky(); }, { threshold: 0, rootMargin: '-120px 0px 0px 0px' }).observe(hero);
    new IntersectionObserver(([e]) => { contactsIn = e.isIntersecting; syncSticky(); }, { threshold: .15 }).observe(contacts);
  } else {
    sticky.classList.add('is-on');
  }

  /* ---------- Знижка: модальне вікно ---------- */
  const dlg = $('#promo');
  const formStep = $('#promoForm');
  const doneStep = $('#promoDone');
  const form = $('#promoFormEl');
  const nameInput = $('#promoName');
  const err = $('#promoErr');
  const codeEl = $('#promoCode');
  const KEY = 'dofamin_promo';
  let pendingItem = '';

  const makeCode = () => {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    const buf = new Uint32Array(4);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    buf.forEach((n) => { s += abc[n % abc.length]; });
    return CONFIG.codePrefix + '-' + s;
  };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) { /* приватний режим */ } };

  const showDone = (name, code, item) => {
    const it = $('#promoItem');
    it.textContent = item ? 'Ваша позиція: ' + item : '';
    it.hidden = !item;
    $('#promoWho').textContent = name;
    $('#promoOffer').textContent = CONFIG.offerText;
    codeEl.textContent = code;
    formStep.hidden = true;
    doneStep.hidden = false;
    setTimeout(() => $('#copyCode').focus({ preventScroll: true }), 60);
  };
  const showForm = () => {
    formStep.hidden = false;
    doneStep.hidden = true;
    err.hidden = true;
  };

  const openPromo = (item) => {
    setNav(false);
    const saved = read();
    pendingItem = item || '';
    if (saved && saved.code) showDone(saved.name, saved.code, pendingItem); else showForm();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    if (!saved) setTimeout(() => nameInput.focus(), 60);
  };
  $$('[data-open-promo]').forEach((b) => b.addEventListener('click', () => openPromo(b.dataset.item)));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) { err.hidden = false; nameInput.focus(); return; }
    const data = { name, code: makeCode(), at: Date.now() };
    save(data);
    showDone(data.name, data.code, pendingItem);

    /* Хочете отримувати заявки? Розкоментуйте та вкажіть свій endpoint
       (Formspree, Google Apps Script, Make тощо):
    fetch('https://formspree.io/f/XXXXXXX', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).catch(() => {});
    */
  });

  let copyTimer;
  $('#copyCode').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const text = codeEl.textContent;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
      const r = document.createRange(); r.selectNodeContents(codeEl);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch (__) { /* ignore */ }
    }
    btn.textContent = ok ? 'Скопійовано' : 'Виділіть код';
    $('#copyStatus').textContent = ok ? 'Код скопійовано' : 'Не вдалося скопіювати, виділіть код вручну';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { btn.textContent = 'Скопіювати'; $('#copyStatus').textContent = ''; }, 1800);
  });

  // Інше ім'я: стерти збережений код і показати форму
  $('#promoReset').addEventListener('click', () => {
    try { localStorage.removeItem(KEY); } catch (_) { /* ignore */ }
    nameInput.value = '';
    showForm();
    nameInput.focus();
  });

  // Закриття кліком по фону (лише якщо і натискання, і відпускання були поза вікном)
  const outside = (e) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let downOutside = false;
  dlg.addEventListener('pointerdown', (e) => { downOutside = outside(e); });
  dlg.addEventListener('click', (e) => { if (downOutside && outside(e)) dlg.close(); downOutside = false; });
})();
