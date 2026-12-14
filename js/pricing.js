// @ts-check
// Pricing: one tab per service. Websites = discount banner + animated package cards; the other services show
// our price next to the Egyptian market range, plus the costs the client pays to others. All numbers come from pricing.data.js.
// Also fills every [data-offer="pct|from|save"] on the page (offer band, pricing banner).
import { SERVICES, WEBSITES, OFFER, discountPct, formatPrice } from './pricing.data.js';
import { t } from './i18n.js';

const gsap = /** @type {any} */ (window).gsap;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = /** @type {HTMLElement} */ (document.querySelector('#pricing'));
const grid = /** @type {HTMLElement} */ (root.querySelector('[data-pgrid]'));

/* ---------- offer numbers everywhere ---------- */
const OFFER_TEXT = { pct: `${OFFER.pct}%`, from: formatPrice(OFFER.from), save: formatPrice(OFFER.save) };
document.querySelectorAll('[data-offer]').forEach(el => {
  const k = /** @type {keyof typeof OFFER_TEXT} */ (/** @type {HTMLElement} */ (el).dataset.offer);
  if (OFFER_TEXT[k]) el.textContent = OFFER_TEXT[k];
});

/* ---------- cards ---------- */
const CHECK = '<svg class="pcheck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

grid.dataset.count = String(WEBSITES.packages.length);
grid.innerHTML = WEBSITES.packages.map(p => {
  const name = t(p.name, p.nameAr);
  return `
    <article class="pcard${p.popular ? ' pcard--pop' : ''}">
      ${p.popular ? `<span class="pcard__pop">${t('Most popular', 'الأكثر طلبًا')}</span>` : ''}
      <span class="pcard__stamp" aria-hidden="true">-${discountPct(p)}%</span>
      <h3 class="pcard__name">${name}</h3>
      <p class="pcard__label">${t('Launch offer · per project', 'عرض الإطلاق · للمشروع الواحد')}</p>
      <div class="pcard__prices">
        <span class="pcard__before"><span class="sr-only">${t('Before: ', 'السعر الأصلي: ')}</span>${formatPrice(p.before)}</span>
        <span class="pcard__off">-${discountPct(p)}%</span>
      </div>
      <p class="pcard__after"><span class="sr-only">${t('Now: ', 'السعر الحالي: ')}</span><span data-price="${p.after}">${formatPrice(p.after)}</span></p>
      <p class="pcard__save">${t('You save', 'توفّر')} <b>${formatPrice(p.before - p.after)}</b></p>
      <ul class="pcard__feat">${p.features.map((f, j) => `<li>${CHECK}<span>${t(f, p.featuresAr[j])}</span></li>`).join('')}</ul>
      <a class="pcard__cta" href="#contact" data-request data-package="${p.id}" data-cursor="${t('Request', 'اطلب')}">
        <span>${t('Request this package', 'اطلب هذه الباقة')}</span>${ARROW}</a>
    </article>`;
}).join('');

const note = /** @type {HTMLElement} */ (root.querySelector('[data-pnote]'));
note.hidden = !WEBSITES.note;
note.textContent = t(WEBSITES.note || '', WEBSITES.noteAr);

/* ---------- other services: market price, our price, client costs ---------- */
const num = (/** @type {number} */ n) => n.toLocaleString('en-US');
/** @param {import('./pricing.data.js').Market} m */
const marketText = m => m.max ? t(`${num(m.min)} – ${num(m.max)} EGP`, `${num(m.min)} – ${num(m.max)} جنيه`)
  : m.monthly ? t(`from ${num(m.min)} EGP a month`, `من ${num(m.min)} جنيه شهريًا`)
  : t(`${num(m.min)}+ EGP`, `${num(m.min)} جنيه فأكثر`);
/** @param {import('./pricing.data.js').Package} p */
const marketGap = p => !p.market ? ''
  : p.market.monthly ? t('Paid once — others charge this every month', 'تُدفع مرة واحدة — بينما يُحتسب في السوق شهريًا')
  : p.market.min > p.after && !p.from ? t(`At least <b>${formatPrice(p.market.min - p.after)}</b> below the market`, `أقل من أدنى سعر في السوق بـ <b>${formatPrice(p.market.min - p.after)}</b>`) : '';

const svcRoot = /** @type {HTMLElement} */ (root.querySelector('[data-psvc]'));
svcRoot.innerHTML = SERVICES.filter(s => s.id !== 'websites').map(s => `
  <div class="ppanel" id="ppanel-${s.id}" role="tabpanel" aria-labelledby="ptab-${s.id}" data-ppanel="${s.id}" hidden>
    <div class="pgrid" data-count="${s.packages.length}">${s.packages.map(p => `
      <article class="pcard pcard--svc${p.popular ? ' pcard--pop' : ''}">
        ${p.popular ? `<span class="pcard__pop">${t('Most popular', 'الأكثر طلبًا')}</span>` : ''}
        <h3 class="pcard__name">${t(p.name, p.nameAr)}</h3>
        <p class="pcard__label">${t('Per project · paid once', 'للمشروع الواحد · تُدفع مرة واحدة')}</p>
        ${p.market ? `<p class="pcard__market">${t('Market price:', 'أسعار السوق:')} <span>${marketText(p.market)}</span></p>` : ''}
        <p class="pcard__after">${p.from ? `<small>${t('From', 'يبدأ من')}</small>` : ''}<span>${formatPrice(p.after)}</span></p>
        ${marketGap(p) ? `<p class="pcard__save">${marketGap(p)}</p>` : ''}
        <ul class="pcard__feat">${p.features.map((f, j) => `<li>${CHECK}<span>${t(f, p.featuresAr[j])}</span></li>`).join('')}</ul>
        <a class="pcard__cta" href="#contact" data-request data-package="${p.id}" data-cursor="${t('Request', 'اطلب')}">
          <span>${t('Request this package', 'اطلب هذه الباقة')}</span>${ARROW}</a>
      </article>`).join('')}
    </div>
    ${s.costs ? `<aside class="pcosts">
      <h3 class="pcosts__title">${t('Paid separately by the client', 'تكاليف يدفعها العميل بشكل منفصل')}</h3>
      <p class="pcosts__lede">${t('These go to Apple, Google, Meta or the server provider — not to us — and are not included in our prices.', 'تُدفع هذه التكاليف لجهات مثل Apple وGoogle وMeta ومزوّد السيرفر، وليست لنا، ولا تدخل ضمن أسعارنا.')}</p>
      <ul>${s.costs.map((c, j) => `<li>${t(c, s.costsAr?.[j])}</li>`).join('')}</ul>
    </aside>` : ''}
    ${s.note ? `<p class="pricing__note">${t(s.note, s.noteAr)}</p>` : ''}
    ${s.id !== 'ai' ? `<p class="pricing__foot">${t('Market prices: what Egyptian software companies advertise for similar work (Nov 2026).', 'أسعار السوق: ما تعلنه شركات البرمجيات في مصر لأعمال مماثلة (نوفمبر 2026).')}</p>` : `<p class="pricing__foot">${t('Market price: what Egyptian companies advertise for a similar chatbot (Nov 2026).', 'أسعار السوق: ما تعلنه الشركات في مصر لخدمة شات بوت مماثلة (نوفمبر 2026).')}</p>`}
  </div>`).join('');

/* ---------- tabs ---------- */
const tabs = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll('[data-ptab]')]);
const panels = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('[data-ppanel]')]);
/** Show one service's prices. @param {string} id @param {boolean} [focus] */
export function showService(id, focus = false) {
  tabs.forEach(b => {
    const on = b.dataset.ptab === id;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  panels.forEach(p => { p.hidden = p.dataset.ppanel !== id; });
  const shown = panels.find(p => !p.hidden);
  if (!reduced && shown && id !== 'websites') gsap.fromTo(shown.querySelectorAll('.pcard, .pcosts'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out', clearProps: 'opacity,transform' });
  window.ScrollTrigger?.refresh();
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => showService(/** @type {string} */ (b.dataset.ptab)));
  b.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const dir = document.documentElement.dir === 'rtl' ? -step : step;
    showService(/** @type {string} */ (tabs[(i + dir + tabs.length) % tabs.length].dataset.ptab), true);
  });
});

/* ---------- motion ---------- */
if (!reduced) {
  // CTA buttons lean toward the cursor
  if (matchMedia('(hover: hover)').matches) grid.querySelectorAll('.pcard__cta').forEach(btn => {
    const b = /** @type {HTMLElement} */ (btn);
    const xTo = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .15); yTo((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });

  // banner + cards enter once: prices count up from the old price, the old price gets struck through
  const cards = [...grid.children];
  const tl = gsap.timeline({ paused: true });
  tl.fromTo('.pricing__deal > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .7, stagger: .08, ease: 'power3.out', clearProps: 'opacity,transform' }, 0)
    .fromTo(cards, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .6, stagger: .08, ease: 'power3.out', clearProps: 'opacity,transform' }, .2);
  cards.forEach((c, i) => {
    const el = /** @type {HTMLElement} */ (c.querySelector('[data-price]')), to = Number(el.dataset.price), p = WEBSITES.packages[i], o = { v: p.before };
    tl.fromTo(c.querySelector('.pcard__before'), { '--strike': 0 }, { '--strike': 1, duration: .4, ease: 'power2.out' }, .5 + i * .08)
      .to(o, { v: to, duration: .9, ease: 'power3.out', onUpdate: () => { el.textContent = formatPrice(o.v); } }, .5 + i * .08)
      .fromTo(c.querySelector('.pcard__stamp'), { scale: 2.4, opacity: 0, rotate: -40 }, { scale: 1, opacity: 1, rotate: -12, duration: .5, ease: 'back.out(2.2)' }, .9 + i * .08)
      .fromTo(c.querySelectorAll('.pcheck path'), { strokeDashoffset: 16 }, { strokeDashoffset: 0, duration: .3, stagger: .05, ease: 'power2.out' }, .7 + i * .08);
  });
  window.ScrollTrigger.create({ trigger: root.querySelector('.pricing__deal'), start: 'top 85%', once: true, onEnter: () => tl.play() });
}
