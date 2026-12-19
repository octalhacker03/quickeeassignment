import { PRODUCTS, COUPONS, CATS, UPI_APPS, BANKS, ALL_BANKS } from './data.js';
import * as S from './state.js';

const { inr } = S;
const root = document.getElementById('app');
const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ui = { sort: 'rel', cat: 'All', cap: 0, loading: true, sheet: null, pick: null, addr: false, codeVal: '', couponErr: '' };
const fresh = () => ({ m: 'upi', app: null, upi: '', card: '', exp: '', cvv: '', name: '', bank: null, busy: false, err: '', t: {} });
let pay = fresh();

/* ---------- shared bits ---------- */
const art = (p, c = '') => `<div class="art ${c}" style="background:${p.bg}" role="img" aria-label="${e(p.name)}">${p.emoji}</div>`;
const opt = (v, t, cur) => `<option value="${v}" ${v == cur ? 'selected' : ''}>${t}</option>`;
const header = () => `<header class="hdr"><a class="logo" href="#/">ORBIT·JUNK</a><a class="bagbtn" href="#/bag" aria-label="Bag, ${S.count()} items">🛍 Bag <b>${S.count()}</b></a></header>`;
const footer = '<footer class="foot">Made with ❤️ by Dhruv Parikh</footer>';
const rows = (t) => `<dl class="sum">
  <div><dt>Total MRP</dt><dd>${inr(t.mrp)}</dd></div>
  <div><dt>Discount</dt><dd class="g">−${inr(t.mrp - t.sub)}</dd></div>
  ${t.coupon ? `<div><dt>Coupon (${e(t.code)})</dt><dd class="g">−${inr(t.coupon)}</dd></div>` : ''}
  <div><dt>Delivery</dt><dd>${t.ship ? inr(t.ship) : 'FREE'}</dd></div>
  <div class="tot"><dt>Amount payable</dt><dd>${inr(t.pay)}</dd></div></dl>`;
function toast(m) {
  const d = document.createElement('div');
  d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m;
  document.body.append(d); setTimeout(() => d.remove(), 1800);
}

/* ---------- 01 listing ---------- */
const card = (p) => `<article class="card">${art(p)}<div class="ci"><small>${e(p.brand)}</small><h3>${e(p.name)}</h3>
  <div class="pr"><b>${inr(p.price)}</b> <s>${inr(p.mrp)}</s> <span class="off">${S.pct(p)}% OFF</span></div>
  <button class="btn sm" data-a="open" data-v="${p.id}">Add to bag</button></div></article>`;

function listing() {
  const head = '<h1>Salvaged<br>from orbit</h1>';
  if (ui.loading) return `<div class="wrap">${head}<div class="grid" aria-busy="true">${'<div class="card sk"><div class="art"></div><div class="ci"><i></i><i></i><i></i></div></div>'.repeat(8)}</div></div>`;
  let l = PRODUCTS.filter((p) => (ui.cat === 'All' || p.cat === ui.cat) && (!ui.cap || p.price <= ui.cap));
  const cmp = { lh: (a, b) => a.price - b.price, hl: (a, b) => b.price - a.price, d: (a, b) => S.pct(b) - S.pct(a) }[ui.sort];
  if (cmp) l = [...l].sort(cmp);
  return `<div class="wrap">${head}<div class="bar">
    <div class="chips" role="group" aria-label="Category">${['All', ...CATS].map((c) => `<button class="chip" aria-pressed="${ui.cat === c}" data-a="cat" data-v="${c}">${c}</button>`).join('')}</div>
    <label>Price <select data-a="cap">${opt(0, 'Any', ui.cap)}${opt(500, 'Under ₹500', ui.cap)}${opt(1000, 'Under ₹1,000', ui.cap)}${opt(2500, 'Under ₹2,500', ui.cap)}</select></label>
    <label>Sort <select data-a="sort">${opt('rel', 'Featured', ui.sort)}${opt('lh', 'Price: low to high', ui.sort)}${opt('hl', 'Price: high to low', ui.sort)}${opt('d', 'Biggest discount', ui.sort)}</select></label></div>
    ${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<div class="empty"><div class="big">🌌</div><p>Nothing floating here with those filters.</p><button class="btn" data-a="clear">Clear filters</button></div>'}</div>`;
}

function sheet() {
  if (!ui.sheet) return '';
  const p = S.prod(ui.sheet);
  return `<div class="scrim" data-a="close"><div class="sheet" role="dialog" aria-modal="true" aria-label="Choose ${e(p.vlabel)} for ${e(p.name)}">
    <div class="sh-h">${art(p, 'sm')}<div><h3>${e(p.name)}</h3><b>${inr(p.price)}</b> <s>${inr(p.mrp)}</s></div></div>
    <p class="lbl">${e(p.vlabel)}</p><div class="chips">${p.variants.map((v) => `<button class="chip" aria-pressed="${ui.pick === v}" data-a="pick" data-v="${e(v)}">${e(v)}</button>`).join('')}</div>
    <div class="row"><button class="btn" data-a="addbag">Add to bag</button><button class="btn ghost" data-a="close">Cancel</button></div></div></div>`;
}

/* ---------- 02 bag ---------- */
function bag() {
  const g = S.get();
  if (!g.bag.length) return '<div class="wrap empty"><div class="big">🕳️</div><h1>Bag is empty</h1><p>Space is big. Your bag should not be this empty.</p><a class="btn" href="#/">Back to shopping</a></div>';
  const t = S.totals();
  const n = S.takeNote();
  const items = g.bag.map((l, i) => {
    const p = S.prod(l.id);
    return `<li class="line">${art(p, 'sm')}<div class="li"><h3>${e(p.name)}</h3>
      <label>${e(p.vlabel)}: <select data-a="var" data-i="${i}" data-k="v${i}">${p.variants.map((v) => opt(e(v), e(v), l.variant)).join('')}</select></label>
      <div><b>${inr(p.price * l.qty)}</b> <s>${inr(p.mrp * l.qty)}</s></div></div>
      <div class="step"><button aria-label="Decrease quantity" data-a="dec" data-i="${i}" data-k="d${i}" ${l.qty < 2 ? 'disabled' : ''}>−</button><span aria-live="polite">${l.qty}</span><button aria-label="Increase quantity" data-a="inc" data-i="${i}" data-k="i${i}" ${l.qty > 9 ? 'disabled' : ''}>+</button></div>
      <button class="rm" data-a="rm" data-i="${i}">Remove</button></li>`;
  }).join('');
  const nudge = t.sub <= 999 ? `<p class="nudge">Add ${inr(1000 - t.sub)} more for free delivery</p>` : '<p class="nudge ok">You get free delivery 🎉</p>';
  return `<div class="wrap co"><div><h1>Your bag</h1>${n ? `<p class="err" role="alert">${e(n)}</p>` : ''}<ul class="lines">${items}</ul></div>
    <aside class="panel"><h2>Price details</h2>
    ${g.coupon ? `<div class="cp on"><span>🏷 <b>${e(g.coupon)}</b> applied</span><button class="rm" data-a="rmc">Remove</button></div>` : '<a class="cp" href="#/coupons">🏷 Apply coupon <span>→</span></a>'}
    ${rows(t)}${nudge}<p class="save">You're saving ${inr(t.save)} on this order</p>
    <a class="btn full" href="#/checkout">Checkout · ${inr(t.pay)}</a></aside></div>`;
}

/* ---------- 03 coupons ---------- */
function coupons() {
  const t = S.totals(), g = S.get();
  const rated = COUPONS.map((c) => ({ c, s: S.couponStatus(c, t.sub) }));
  const av = rated.filter((x) => x.s.ok), un = rated.filter((x) => !x.s.ok);
  const best = av.length ? av.reduce((a, b) => (S.discountFor(b.c, t.sub) > S.discountFor(a.c, t.sub) ? b : a)).c.code : null;
  const item = ({ c, s }) => `<li class="cpn ${s.ok ? '' : 'dim'}"><div><b class="code">${c.code}</b>${c.code === best ? ' <span class="best">BEST OFFER</span>' : ''}
    <h3>${e(c.title)}</h3><p>${e(c.desc)}</p><small>Min order ${inr(c.min)} · Expires ${S.fdate(c.expiry)}</small>${s.ok ? '' : `<p class="why">${s.reason}</p>`}</div>
    ${s.ok ? (g.coupon === c.code ? '<button class="btn sm" disabled>Applied</button>' : `<button class="btn sm" data-a="apply" data-v="${c.code}">Apply</button>`) : ''}</li>`;
  return `<div class="wrap narrow"><a href="#/bag">← Back to bag</a><h1>Coupons</h1>
    <form data-a="manual" class="manual"><label for="cc">Have a code?</label><div class="row"><input id="cc" name="code" value="${e(ui.codeVal)}" autocomplete="off" autocapitalize="characters" placeholder="Enter code"><button class="btn">Apply</button></div>
    <p class="err" role="alert">${e(ui.couponErr)}</p></form>
    <h2>Available (${av.length})</h2>${av.length ? `<ul class="cpns">${av.map(item).join('')}</ul>` : '<p>Nothing unlocked yet. Add more to your bag.</p>'}
    <h2>Unavailable (${un.length})</h2><ul class="cpns">${un.map(item).join('')}</ul></div>`;
}

/* ---------- 04 checkout ---------- */
const net = (d) => (/^4/.test(d) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : /^(60|65|81|82|508)/.test(d) ? 'RuPay' : '');
function validate(t) {
  const x = {}, p = pay; let ok = false;
  if (p.m === 'upi') {
    if (p.upi && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(p.upi)) x.upi = 'Enter a valid UPI ID, like name@bank';
    ok = !!p.app || (!!p.upi && !x.upi);
  } else if (p.m === 'card') {
    const d = p.card.replace(/\s/g, '');
    if (d.length !== 16) x.card = 'Card number must be 16 digits';
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(p.exp);
    if (!m) x.exp = 'Use MM/YY';
    else if (new Date(2000 + +m[2], +m[1], 1) <= new Date()) x.exp = 'This card has expired';
    if (!/^\d{3}$/.test(p.cvv)) x.cvv = 'CVV is 3 digits';
    if (p.name.trim().length < 2) x.name = 'Enter the name on the card';
    ok = !Object.keys(x).length;
  } else if (p.m === 'nb') ok = !!p.bank;
  else ok = t.pay < 5000;
  return { ok, errs: x };
}
function sync() {
  const v = validate(S.totals());
  const b = document.getElementById('pay'); if (b) b.disabled = !v.ok || pay.busy;
  document.querySelectorAll('[data-err]').forEach((s) => { const f = s.dataset.err; s.textContent = (pay.t[f] && v.errs[f]) || ''; });
  const n = document.getElementById('net'); if (n) n.textContent = net(pay.card.replace(/\s/g, ''));
}
const field = (f, label, attrs = '') => `<label for="f-${f}">${label}</label><input id="f-${f}" data-f="${f}" value="${e(pay[f])}" ${attrs}><span class="err" data-err="${f}" role="alert"></span>`;

function checkout() {
  const g = S.get(), t = S.totals(), v = validate(t);
  const addrs = g.addresses.map((a, i) => `<label class="opt"><input type="radio" name="addr" data-a="addr" data-i="${i}" ${g.addrSel === i ? 'checked' : ''}><span><b>${e(a.name)}</b><br>${e(a.line)}, ${e(a.city)} ${e(a.pin)}</span></label>`).join('');
  const addrForm = ui.addr ? `<form data-a="addrform" class="aform"><input name="name" placeholder="Full name" aria-label="Full name" required><input name="line" placeholder="Address line" aria-label="Address line" required><input name="city" placeholder="City" aria-label="City" required><input name="pin" placeholder="6-digit pincode" aria-label="Pincode" inputmode="numeric" pattern="\\d{6}" title="6 digit pincode" required><div class="row"><button class="btn sm">Save address</button><button type="button" class="btn sm ghost" data-a="addrcancel">Cancel</button></div></form>` : '<button class="btn sm ghost" data-a="addrnew">+ Add new address</button>';
  const cod = t.pay < 5000;
  const tabs = [['upi', 'UPI'], ['card', 'Card'], ['nb', 'Net banking'], ['cod', 'Cash on delivery']].map(([k, n]) => `<button class="chip" aria-pressed="${pay.m === k}" data-a="method" data-v="${k}" ${k === 'cod' && !cod ? 'disabled' : ''}>${n}</button>`).join('');
  let panel = '';
  if (pay.m === 'upi') panel = `<div class="chips apps">${UPI_APPS.map((a) => `<button class="chip" aria-pressed="${pay.app === a}" data-a="papp" data-v="${a}">${a}</button>`).join('')}</div><p class="or">or enter UPI ID</p>${field('upi', 'UPI ID', 'placeholder="name@bank" autocomplete="off"')}`;
  if (pay.m === 'card') panel = `${field('card', 'Card number', 'inputmode="numeric" placeholder="1234 5678 9012 3456" autocomplete="off"')}<span id="net" class="netl">${net(pay.card.replace(/\s/g, ''))}</span>
    <div class="two"><div>${field('exp', 'Expiry (MM/YY)', 'inputmode="numeric" placeholder="MM/YY" autocomplete="off"')}</div><div>${field('cvv', 'CVV', 'inputmode="numeric" type="password" placeholder="•••" autocomplete="off"')}</div></div>${field('name', 'Name on card', 'autocomplete="off"')}`;
  if (pay.m === 'nb') panel = `<div class="chips">${BANKS.map((b) => `<button class="chip" aria-pressed="${pay.bank === b}" data-a="pbank" data-v="${b}">${b}</button>`).join('')}</div><label for="allb">All banks</label><select id="allb" data-a="bank"><option value="">Select your bank</option>${ALL_BANKS.map((b) => opt(b, b, pay.bank)).join('')}</select>`;
  if (pay.m === 'cod') panel = '<p>Pay in cash when your order arrives. Available for orders under ₹5,000.</p>';
  const label = pay.busy ? 'Processing…' : (pay.err ? 'Retry · ' : 'Pay ') + inr(t.pay);
  return `<div class="wrap co"><div><a href="#/bag">← Back to bag</a><h1>Checkout</h1>
    <section class="box"><h2>Delivery address</h2>${addrs}${addrForm}</section>
    <section class="box mobsum"><h2>Order summary</h2>${rows(t)}</section>
    <section class="box"><h2>Payment</h2><p class="secure">🔒 Mock checkout. Nothing is charged and no card is stored.</p><div class="chips" role="group" aria-label="Payment method">${tabs}</div>${!cod ? '<p class="small">Cash on delivery is only for orders under ₹5,000.</p>' : ''}<div class="pp">${panel}</div></section></div>
    <aside class="side panel"><div class="detail"><h2>Order summary</h2><ul class="mini">${g.bag.map((l) => `<li>${e(S.prod(l.id).name)} (${e(l.variant)}) × ${l.qty}</li>`).join('')}</ul>${rows(t)}</div>
    ${pay.err ? `<p class="err" role="alert">${e(pay.err)}</p>` : ''}
    <button id="pay" class="btn full" data-a="pay" ${v.ok && !pay.busy ? '' : 'disabled'}>${label}</button></aside></div>`;
}

/* ---------- 05 success ---------- */
function success() {
  const o = S.get().order;
  const dt = new Date(o.ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const eta = new Date(o.ts + 4 * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="wrap narrow ok"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg>
    <h1>Order placed!</h1><p>Your junk is on its way.</p>
    <dl class="sum"><div><dt>Order ID</dt><dd>${e(o.id)}</dd></div><div><dt>Amount paid</dt><dd>${inr(o.amount)}</dd></div><div><dt>Payment</dt><dd>${e(o.method)}</dd></div><div><dt>Placed on</dt><dd>${dt}</dd></div><div><dt>Delivery by</dt><dd>${eta}</dd></div></dl>
    <h2>Items</h2><ul class="mini">${o.items.map((i) => `<li>${e(i.name)} (${e(i.variant)}) × ${i.qty} · ${inr(i.price * i.qty)}</li>`).join('')}</ul>
    <button class="btn full" data-a="done">Continue shopping</button></div>`;
}

/* ---------- render + router ---------- */
const routes = { '/': listing, '/bag': bag, '/coupons': coupons, '/checkout': checkout, '/success': success };
function render() {
  const r = location.hash.slice(1) || '/';
  if (r === '/checkout' && !S.get().bag.length) return void (location.hash = '/bag');
  if (r === '/success' && !S.get().order) return void (location.hash = '/');
  const k = document.activeElement?.dataset?.k;
  root.innerHTML = `${header()}<main>${(routes[r] || listing)()}</main>${r === '/' ? sheet() : ''}${footer}`;
  if (k) root.querySelector(`[data-k="${k}"]`)?.focus();
}

/* ---------- actions ---------- */
const act = {
  cat: (el) => (ui.cat = el.dataset.v),
  clear: () => { ui.cat = 'All'; ui.cap = 0; },
  open: (el) => { ui.sheet = +el.dataset.v; ui.pick = S.prod(ui.sheet).variants[0]; },
  pick: (el) => (ui.pick = el.dataset.v),
  close: () => (ui.sheet = null),
  addbag: () => { S.add(ui.sheet, ui.pick); ui.sheet = null; toast('Added to bag'); },
  inc: (el) => S.setQty(+el.dataset.i, S.get().bag[+el.dataset.i].qty + 1),
  dec: (el) => S.setQty(+el.dataset.i, S.get().bag[+el.dataset.i].qty - 1),
  rm: (el) => S.remove(+el.dataset.i),
  rmc: () => S.setCoupon(null),
  apply: (el) => { S.setCoupon(el.dataset.v); location.hash = '/bag'; },
  method: (el) => (pay.m = el.dataset.v),
  papp: (el) => { pay.app = el.dataset.v; pay.upi = ''; },
  pbank: (el) => (pay.bank = el.dataset.v),
  addrnew: () => (ui.addr = true),
  addrcancel: () => (ui.addr = false),
  pay: () => {
    const t = S.totals();
    if (pay.busy || !validate(t).ok) return;
    pay.busy = true; pay.err = '';
    setTimeout(() => {
      pay.busy = false;
      if (pay.m === 'upi' && pay.upi.toLowerCase() === 'fail@upi') { pay.err = 'Payment failed. The UPI request was declined. Retry or pick another method.'; return render(); }
      const d = pay.card.replace(/\s/g, '');
      const method = { upi: `UPI (${pay.app || pay.upi})`, card: `${net(d) || 'Card'} ending ${d.slice(-4)}`, nb: `Net banking (${pay.bank})`, cod: 'Cash on delivery' }[pay.m];
      S.placeOrder({ id: 'ORB' + Date.now().toString(36).toUpperCase(), amount: t.pay, method, ts: Date.now(), items: S.get().bag.map((l) => ({ name: S.prod(l.id).name, variant: l.variant, qty: l.qty, price: S.prod(l.id).price })) });
      pay = fresh(); location.hash = '/success';
    }, 2000);
  },
  done: () => { S.finish(); location.hash = '/'; },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('button[data-a],div[data-a]');
  if (!el) return;
  if (el.tagName === 'DIV' && ev.target !== el) return; // scrim click only
  act[el.dataset.a]?.(el);
  render();
});
document.addEventListener('change', (ev) => {
  const el = ev.target, a = el.dataset.a;
  if (a === 'sort') ui.sort = el.value;
  else if (a === 'cap') ui.cap = +el.value;
  else if (a === 'var') S.setVariant(+el.dataset.i, el.value);
  else if (a === 'addr') S.selAddr(+el.dataset.i);
  else if (a === 'bank') pay.bank = el.value || null;
  else return;
  render();
});
document.addEventListener('input', (ev) => {
  const el = ev.target, f = el.dataset.f;
  if (!f) return;
  let v = el.value;
  if (f === 'card') v = v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  if (f === 'exp') { v = v.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); }
  if (f === 'cvv') v = v.replace(/\D/g, '').slice(0, 3);
  el.value = v; pay[f] = v;
  if (f === 'upi') { pay.app = null; document.querySelectorAll('.apps [aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
  sync();
});
document.addEventListener('focusout', (ev) => { const f = ev.target.dataset?.f; if (f) { pay.t[f] = 1; sync(); } });
document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target, d = Object.fromEntries(new FormData(f));
  if (f.dataset.a === 'addrform') { S.addAddr({ name: d.name.trim(), line: d.line.trim(), city: d.city.trim(), pin: d.pin }); ui.addr = false; return render(); }
  const code = (d.code || '').trim().toUpperCase(), c = COUPONS.find((x) => x.code === code);
  ui.codeVal = code; ui.couponErr = '';
  if (!code) ui.couponErr = 'Enter a coupon code.';
  else if (!c) ui.couponErr = `"${code}" is not a valid coupon code.`;
  else {
    const st = S.couponStatus(c, S.totals().sub);
    if (!st.ok) ui.couponErr = `${c.code}: ${st.reason}.`;
    else { S.setCoupon(c.code); ui.codeVal = ''; location.hash = '/bag'; return; }
  }
  render();
});
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); } });
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); ui.couponErr = ''; render(); });

render();
setTimeout(() => { ui.loading = false; render(); }, 700);
