// State + pricing. One source of truth for every screen.
import { PRODUCTS, COUPONS } from './data.js';

const KEY = 'orbitjunk.v1';
const DEFAULT = {
  bag: [], coupon: null, order: null, addrSel: 0,
  addresses: [{ name: 'Aarav Shah', line: '12 Satellite Road', city: 'Ahmedabad', pin: '380015' }],
};
let s;
try { s = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { s = { ...DEFAULT }; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
let note = '';

export const get = () => s;
export const prod = (id) => PRODUCTS.find((p) => p.id === id);
export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
export const pct = (p) => Math.round(100 - (p.price / p.mrp) * 100);
export const fdate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const count = () => s.bag.reduce((a, l) => a + l.qty, 0);
export const takeNote = () => { const n = note; note = ''; return n; };

export function add(id, variant) {
  const l = s.bag.find((x) => x.id === id && x.variant === variant);
  l ? (l.qty = Math.min(10, l.qty + 1)) : s.bag.push({ id, variant, qty: 1 });
  save();
}
export function setQty(i, q) { s.bag[i].qty = Math.max(1, Math.min(10, q)); save(); }
export function remove(i) { s.bag.splice(i, 1); save(); }
export function setVariant(i, v) {
  const it = s.bag[i];
  const dup = s.bag.findIndex((x, j) => j !== i && x.id === it.id && x.variant === v);
  if (dup > -1) { s.bag[dup].qty = Math.min(10, s.bag[dup].qty + it.qty); s.bag.splice(i, 1); } else it.variant = v;
  save();
}
export const setCoupon = (code) => { s.coupon = code; save(); };
export const selAddr = (i) => { s.addrSel = i; save(); };
export const addAddr = (a) => { s.addresses.push(a); s.addrSel = s.addresses.length - 1; save(); };
export const placeOrder = (o) => { s.order = o; save(); };
export const finish = () => { s.bag = []; s.coupon = null; s.order = null; save(); };

export function couponStatus(c, sub) {
  if (new Date(c.expiry + 'T23:59:59') < new Date()) return { ok: false, reason: 'Expired on ' + fdate(c.expiry) };
  if (sub < c.min) return { ok: false, reason: `Add ${inr(c.min - sub)} more to unlock` };
  return { ok: true };
}
export const discountFor = (c, sub) => (c.type === 'flat' ? c.value : Math.min(Math.round((sub * c.value) / 100), c.cap));

// Delivery is judged on the item subtotal (before coupon): free above ₹999, else ₹49.
export function totals() {
  let mrp = 0, sub = 0;
  for (const l of s.bag) { const p = prod(l.id); mrp += p.mrp * l.qty; sub += p.price * l.qty; }
  let c = COUPONS.find((x) => x.code === s.coupon);
  if (c) {
    const st = couponStatus(c, sub);
    if (!st.ok) { note = `Coupon ${c.code} was removed: ${st.reason.toLowerCase()}.`; s.coupon = null; c = null; save(); }
  }
  const coupon = c ? Math.min(discountFor(c, sub), sub) : 0;
  const ship = sub === 0 || sub > 999 ? 0 : 49;
  return { mrp, sub, coupon, code: c?.code, ship, pay: sub - coupon + ship, save: mrp - sub + coupon };
}
