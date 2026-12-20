/* دُلني — السكربت المشترك */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = document.body.dataset.page;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasG = typeof gsap !== 'undefined';
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5m6-6-6 6 6 6"/></svg>';
const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5L20 7"/></svg>';

/* الصور غير المتوفرة تُظهر خلفية الهوية */
const miss = i => i.classList.add('miss');
$$('.ph img').forEach(i => { if (i.complete && !i.naturalWidth) miss(i); else i.addEventListener('error', () => miss(i)); });

/* ستارة الانتقال بين الصفحات */
const curtain = $('#curtain');
setTimeout(() => curtain && curtain.classList.add('up'), reduce ? 0 : 950);
addEventListener('pageshow', e => { if (e.persisted && curtain) { curtain.classList.remove('down'); curtain.classList.add('up'); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || !curtain || reduce) return;
  const href = a.getAttribute('href');
  if (!/\.html/.test(href) || a.target || e.metaKey || e.ctrlKey) return;
  const here = location.pathname.split('/').pop() || 'index.html';
  if (href.split('#')[0] === here) return;
  e.preventDefault();
  curtain.classList.remove('up'); curtain.classList.add('down');
  setTimeout(() => { location.href = href; }, 430);
});

/* التمرير الناعم */
let lenis = null;
if (!reduce && typeof Lenis !== 'undefined') {
  lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)) });
  if (hasG && typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const loop = t => { lenis.raf(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const t = a.getAttribute('href');
  const el = t.length > 1 && document.getElementById(t.slice(1));
  if (!el) return;
  e.preventDefault();
  closeMenu();
  lenis ? lenis.scrollTo(el, { offset: -80 }) : el.scrollIntoView({ behavior: 'smooth' });
});

/* الهيدر */
const hdr = $('#hdr');
let last = 0;
const onScroll = () => {
  const y = scrollY;
  hdr.classList.toggle('solid', y > 40 || page !== 'home');
  hdr.classList.toggle('hide', y > 500 && y > last && !document.body.classList.contains('menu'));
  last = y;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* قائمة الجوال */
const burger = $('#burger'), drawer = $('#drawer');
function closeMenu() { document.body.classList.remove('menu'); drawer && drawer.classList.remove('open'); burger && burger.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
burger && burger.addEventListener('click', () => {
  const open = !drawer.classList.contains('open');
  drawer.classList.toggle('open', open); document.body.classList.toggle('menu', open);
  burger.setAttribute('aria-expanded', String(open));
  lenis && (open ? lenis.stop() : lenis.start());
});
drawer && drawer.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

/* المؤشر */
const cur = $('#cur');
if (cur && matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  const tick = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(tick); };
  tick();
  document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,summary,label,.tilt')));
}

/* ميلان البطاقات */
if (!reduce && matchMedia('(hover:hover)').matches) {
  $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateZ(0)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* الباقات */
const plans = [
  { n: 'انطلاقة', f: 'لفكرة تبدأ من الصفر', p: '4,900', i: [['التأسيس والتراخيص', 1], ['الشعار ولوحة الألوان', 1], ['دليل الهوية الكامل', 0], ['موقع إلكتروني', 0], ['التسويق', 0]] },
  { n: 'نمو', f: 'لمنشأة قائمة تريد الانطلاق رقميًا', p: '12,500', hot: 1, i: [['الشعار ولوحة الألوان', 1], ['دليل الهوية الكامل', 1], ['موقع تعريفي', 1], ['تسويق لمدة شهر', 1], ['تطبيق جوال', 0]] },
  { n: 'متكاملة', f: 'لمن يريد الرحلة كاملة', p: 'حسب المشروع', i: [['التأسيس والتراخيص', 1], ['الهوية الكاملة', 1], ['موقع أو متجر إلكتروني', 1], ['تطبيق جوال', 1], ['تسويق لمدة 3 أشهر', 1]] }
];
const pg = $('#plGrid');
if (pg) pg.innerHTML = plans.map((p, k) => `
  <article class="pl rv${p.hot ? ' hot' : ''}">${p.hot ? '<span class="badge">الأكثر طلبًا</span>' : ''}
    <h3>${p.n}</h3><p class="for">${p.f}</p>
    <div class="price">${/\d/.test(p.p) ? `${p.p} <small>ر.س تبدأ من</small>` : p.p}</div>
    <ul>${p.i.map(([t, on]) => `<li class="${on ? '' : 'off'}">${on ? check : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 12h12"/></svg>'}${t}</li>`).join('')}</ul>
    <a href="start.html#plan-${k}" class="btn ${p.hot ? '' : 'btn-line'}">اطلب هذه الباقة ${arrow}</a>
  </article>`).join('');

/* معرض الأعمال */
const works = [
  { n: 'بُستان', d: 'متجر منتجات زراعية', img: 'work-1.webp', c: ['setup', 'brand', 'digital'] },
  { n: 'قهوة سَمَر', d: 'مقهى مختص في الرياض', img: 'work-2.webp', c: ['brand', 'marketing'] },
  { n: 'مَسار', d: 'تطبيق خدمات نقل', img: 'work-3.webp', c: ['digital'] },
  { n: 'رُكن', d: 'عيادة تجميل أسنان', img: 'work-4.webp', c: ['setup', 'brand', 'digital', 'marketing'] },
  { n: 'نَسيج', d: 'علامة أزياء محلية', img: 'work-5.webp', c: ['brand', 'marketing'] },
  { n: 'أساس', d: 'شركة مقاولات', img: 'work-6.webp', c: ['setup', 'digital'] }
];
const cl = { setup: 'تأسيس', brand: 'هوية', digital: 'مواقع وتطبيقات', marketing: 'تسويق' };
const gal = $('#gal');
if (gal) {
  gal.innerHTML = works.map(w => `<a class="pj rv" href="start.html" data-c="${w.c.join(' ')}"><div class="ph"><img src="img/${w.img}" alt="مشروع ${w.n}"><span class="shade"></span><div class="over"><div><h3>${w.n}</h3><small>${w.d}</small></div><span class="go">${arrow}</span></div></div><div class="tags">${w.c.map(c => `<span>${cl[c]}</span>`).join('')}</div></a>`).join('');
  $$('#gal img').forEach(i => i.addEventListener('error', () => miss(i)));
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    $$('.pj').forEach(p => {
      const show = f === 'all' || p.dataset.c.split(' ').includes(f);
      p.classList.toggle('off', !show);
      if (show && hasG && !reduce) gsap.fromTo(p, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out' });
    });
    typeof ScrollTrigger !== 'undefined' && ScrollTrigger.refresh();
  });
}

/* جدول مقارنة الباقات */
const cmp = $('#cmpT');
if (cmp) {
  const rows = [
    ['التأسيس'],
    ['السجل التجاري والتراخيص', 1, 0, 1], ['التسجيل الضريبي', 1, 0, 1], ['تسجيل العلامة التجارية', 0, 0, 1],
    ['الهوية'],
    ['تصميم الشعار', 1, 1, 1], ['لوحة الألوان والخطوط', 1, 1, 1], ['دليل الهوية الكامل', 0, 1, 1], ['المطبوعات والتغليف', 0, 'أساسية', 'كاملة'],
    ['الحلول الرقمية'],
    ['موقع إلكتروني', 0, 'تعريفي', 'موقع أو متجر'], ['تطبيق جوال', 0, 0, 1], ['دعم فني بعد الإطلاق', 0, 'شهر', '3 أشهر'],
    ['التسويق'],
    ['إدارة الحسابات', 0, 'شهر', '3 أشهر'], ['إعلانات ممولة', 0, 1, 1], ['حملة افتتاح', 0, 0, 1]
  ];
  const cell = (v, k) => `<td class="${k === 1 ? 'hot' : ''}">${v === 1 ? check : v === 0 ? '<span class="no">—</span>' : v}</td>`;
  cmp.innerHTML = `<thead><tr><th>البند</th><th>انطلاقة</th><th class="hot">نمو</th><th>متكاملة</th></tr></thead><tbody>${rows.map(r => r.length === 1 ? `<tr class="grp"><td colspan="4">${r[0]}</td></tr>` : `<tr><td>${r[0]}</td>${r.slice(1).map(cell).join('')}</tr>`).join('')}</tbody>`;
}

/* الأسئلة الشائعة */
const fq = $('#fqList');
if (fq) {
  const data = [
    ['عن دُلني', [
      ['ما الذي تقدّمه دُلني بالضبط؟', 'نتولى مشروعك من الفكرة حتى السوق: التأسيس والتراخيص، والهوية البصرية، والمواقع والتطبيقات، والتسويق، بإدارة فريق واحد.'],
      ['هل يجب أن يكون لدي سجل تجاري قبل التواصل معكم؟', 'لا، يمكنك أن تأتي بالفكرة فقط، ونبدأ معك من التأسيس.'],
      ['هل تقدّمون خدماتكم في كل مدن المملكة؟', 'نعم، نعمل مع عملاء في مختلف مدن المملكة، وتتم أغلب المراحل عن بُعد مع لقاءات حضورية عند الحاجة.']]],
    ['الخدمات', [
      ['هل يمكنني طلب خدمة واحدة فقط؟', 'نعم، كل خدمة متاحة منفصلة، والباقات خيار لمن يريد الرحلة كاملة.'],
      ['هل تطوّرون هوية موجودة؟', 'نعم، نقيّم الهوية الحالية ونقترح تطويرًا يحافظ على ما يعرفه عملاؤك عنك.'],
      ['هل تبنون متاجر إلكترونية وتطبيقات؟', 'نعم، نصمم ونطور المواقع التعريفية والمتاجر وتطبيقات iOS وAndroid ولوحات التحكم.']]],
    ['المدة والمتابعة', [
      ['كم تستغرق رحلة المشروع كاملة؟', 'تختلف حسب النشاط والخدمات المطلوبة، ونحدد مدة كل مرحلة في خطة العمل قبل البدء.'],
      ['كيف أتابع سير العمل؟', 'يتولى مشروعك مدير واحد يرسل لك تحديثات أسبوعية، ولا ننتقل لمرحلة قبل موافقتك.'],
      ['ماذا يحدث بعد الإطلاق؟', 'نوفّر الدعم الفني ومتابعة الأداء التسويقي حسب الباقة المختارة.']]],
    ['الأسعار والدفع', [
      ['كيف تُحسب تكلفة المشروع؟', 'حسب الخدمات المطلوبة وحجم العمل، ونرسل لك عرض سعر واضحًا مع خطة العمل.'],
      ['كيف تتم عملية الدفع؟', 'على دفعات مرتبطة بمراحل المشروع، تُحدد في العقد قبل البدء.'],
      ['من يملك حقوق الهوية والملفات بعد التسليم؟', 'تنتقل ملكية التصاميم والملفات النهائية إليك بعد إتمام الدفعات.']]]
  ];
  const id = k => 'cat-' + k;
  $('#cats').innerHTML = `<button class="on" data-k="all">كل الأسئلة <span>${data.reduce((a, g) => a + g[1].length, 0)}</span></button>` + data.map((g, k) => `<button data-k="${k}">${g[0]} <span>${g[1].length}</span></button>`).join('');
  fq.innerHTML = data.map((g, k) => `<div class="fq-group" id="${id(k)}" data-k="${k}"><h2>${g[0]}</h2><div class="faq">${g[1].map(([q, a]) => `<details><summary>${q}<i></i></summary><p class="ans">${a}</p></details>`).join('')}</div></div>`).join('') + '<p class="nores" id="nores" hidden>لم نجد سؤالًا مطابقًا. جرّب كلمة أخرى، أو <a href="contact.html" style="color:var(--copper)">اسألنا مباشرة</a>.</p>';
  let cat = 'all';
  const apply = () => {
    const q = $('#q').value.trim();
    let any = 0;
    $$('.fq-group').forEach(g => {
      let n = 0;
      $$('details', g).forEach(d => { const ok = !q || d.textContent.includes(q); d.classList.toggle('off', !ok); if (ok) n++; if (q && ok) d.open = true; });
      const vis = (cat === 'all' || g.dataset.k === cat) && n > 0;
      g.classList.toggle('off', !vis); if (vis) any++;
    });
    $('#nores').hidden = !!any;
    typeof ScrollTrigger !== 'undefined' && ScrollTrigger.refresh();
  };
  $('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.k; $$('#cats button').forEach(x => x.classList.toggle('on', x === b)); apply(); });
  $('#q').addEventListener('input', apply);
}

/* نموذج التواصل */
const ct = $('#ctForm');
if (ct) ct.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  $$('[required]', ct).forEach(f => { const bad = !f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 9); f.classList.toggle('bad', bad); if (bad) ok = false; });
  if (!ok) return;
  $('#ctOk').hidden = false; ct.reset();
});

/* الأنيميشن */
if (hasG && !reduce) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .09 }) });

  /* عدّادات */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '', o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => { el.textContent = pre + Math.round(o.v) + suf; } }) });
  });

  /* رسم المسارات */
  const draw = p => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }); return l; };

  $$('.ctaArrow,#ctaArrow').forEach(ca => { draw(ca); gsap.to(ca, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: ca.closest('.cta'), start: 'top 85%', end: 'center 50%', scrub: true } }); });
  if (page === 'inner') {
    gsap.from('.phero [data-in]', { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', delay: 1.05 });
    $$('.srow .media .ph, .story .stack .ph').forEach(p => gsap.fromTo(p, { clipPath: 'inset(12% 8% 12% 8% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 50%', scrub: true } }));
    $$('.srow .no').forEach(n => gsap.from(n, { scale: .6, opacity: 0, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'top 40%', scrub: true } }));
  }

  if (page === 'home') {
    /* الواجهة */
    const t = $('#heroTitle');
    const words = [];
    [...t.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); words.push(s); } });
        n.replaceWith(frag);
      } else { n.classList.add('w'); words.push(n); }
    });
    const route = $('#route'), ul = $('#underline');
    draw(route); draw(ul);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 1.1 });
    tl.from(words, { yPercent: 60, opacity: 0, duration: 1.1, stagger: .06 })
      .from('[data-in]', { y: 24, opacity: 0, duration: 1, stagger: .1 }, .15)
      .to(ul, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, .8)
      .to(route, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, .3)
      .from('.stn', { scale: 0, transformOrigin: 'center', duration: .7, stagger: .45, ease: 'back.out(2.5)' }, .7)
      .from('.chip', { y: 18, opacity: 0, duration: .8, stagger: .45 }, .9)
      .from('#arrowHead', { y: 40, opacity: 0, duration: 1, ease: 'back.out(2)' }, 2.4);
    gsap.to('.chip', { y: '-=10', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: .5 } , delay: 4.1 });
    gsap.to('.art svg', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* المشكلة والحل */
    $$('#tangle .clean path').forEach(draw);
    gsap.set('#hub', { scale: 0, transformOrigin: '70px 190px' });
    const ps = gsap.timeline({ scrollTrigger: { trigger: '#tangle', start: 'top 75%', end: 'bottom 40%', scrub: 1 } });
    ps.to('#tangle .mess path', { opacity: .12, stagger: .05 })
      .to('#tangle .clean path', { strokeDashoffset: 0, stagger: .08 }, .1)
      .to('#hub', { scale: 1, ease: 'back.out(2)' }, .6);

    /* الرحلة */
    const steps = $$('.step'), mob = matchMedia('(max-width:900px)').matches;
    gsap.to('#trackFill', { [mob ? 'scaleY' : 'scaleX']: 1, ease: 'none', scrollTrigger: {
      trigger: '#steps', start: 'top 70%', end: 'bottom 55%', scrub: .6,
      onUpdate: s => steps.forEach((el, k) => el.classList.toggle('lit', s.progress >= k / (steps.length - 1) - .02))
    } });

    /* الأعمال */
    $$('.wk .pic').forEach(p => {
      gsap.fromTo(p, { clipPath: 'inset(18% 10% 18% 10% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 45%', scrub: true } });
      gsap.fromTo(p.firstElementChild, { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

  }

  if (page === 'service') {
    gsap.from('.phero [data-in]', { y: 30, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', delay: 1.05 });
    const sp = $('#spiral');
    if (sp) { draw(sp); gsap.to(sp, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', delay: 1.15 }); }
    $$('.stage').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 65%', end: 'bottom 35%', toggleClass: 'lit' }));
    const pf = $('#procFill');
    if (pf) gsap.to(pf, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.stages', start: 'top 65%', end: 'bottom 50%', scrub: .5 } });
  }

  if (page === 'start') gsap.from('[data-in]', { y: 26, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', delay: 1.05 });
} else {
  $$('.rv').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
  $$('.step').forEach(e => e.classList.add('lit'));
}

/* ===== نموذج ابدأ مشروعك ===== */
const form = $('#wiz');
if (form) {
  const panes = $$('.pane', form), bar = $('#bar'), lbl = $('#stepLbl'), back = $('#back'), next = $('#next'), done = $('#done');
  let i = 0;
  const h = location.hash.slice(1);
  const pre = { branding: 'svc-brand', setup: 'svc-setup', digital: 'svc-web', marketing: 'svc-mkt', consult: 'svc-help' };
  if (pre[h]) { const c = document.getElementById(pre[h]); if (c) c.checked = true; }
  const pm = h.match(/^plan-(\d)$/);
  if (pm) { const sel = $('#plan'); if (sel) sel.selectedIndex = +pm[1] + 1; }
  const names = ['مرحلة المشروع', 'الخدمات المطلوبة', 'عن مشروعك', 'الميزانية والوقت', 'بيانات التواصل'];
  const show = (focus = true) => {
    panes.forEach((p, k) => { p.hidden = k !== i; });
    bar.style.width = ((i + 1) / panes.length * 100) + '%';
    lbl.textContent = `الخطوة ${i + 1} من ${panes.length}: ${names[i]}`;
    back.hidden = i === 0;
    next.innerHTML = i === panes.length - 1 ? 'أرسل الطلب ' + arrow : 'التالي ' + arrow;
    $$('.dots-nav i').forEach((d, k) => d.classList.toggle('on', k <= i));
    if (hasG && !reduce) gsap.from(panes[i], { x: -30, opacity: 0, duration: .6, ease: 'expo.out' });
    if (focus) { const f = panes[i].querySelector('input,select,textarea'); f && f.focus({ preventScroll: true }); }
  };
  const valid = () => {
    const p = panes[i], err = $('.err', p);
    let ok = true;
    if (p.dataset.need === 'radio') ok = !!p.querySelector('input:checked');
    if (p.dataset.need === 'check') ok = !!p.querySelector('input:checked');
    $$('[required]', p).forEach(f => { if (!f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 9)) { ok = false; f.classList.add('bad'); } else f.classList.remove('bad'); });
    if (err) err.hidden = ok;
    return ok;
  };
  next.addEventListener('click', () => {
    if (!valid()) return;
    if (i < panes.length - 1) { i++; show(); }
    else {
      form.hidden = true; done.hidden = false;
      const nm = $('#name').value.trim().split(' ')[0];
      $('#doneName').textContent = nm ? `شكرًا لك يا ${nm}،` : 'شكرًا لك،';
      if (hasG && !reduce) gsap.from(done.children, { y: 26, opacity: 0, duration: .9, stagger: .1, ease: 'expo.out' });
    }
  });
  back.addEventListener('click', () => { if (i > 0) { i--; show(); } });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', () => { const err = $('.err', panes[i]); if (err && !err.hidden) valid(); });
  $('#again') && $('#again').addEventListener('click', () => { form.reset(); i = 0; done.hidden = true; form.hidden = false; show(); });
  show(false);
}
}
