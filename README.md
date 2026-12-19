# Orbit Junk: Quickeee engineering assignment

A five-screen mock shopping flow (listing → bag → coupons → checkout → success) for a store that sells salvaged space junk. No backend, no build step.

**Live:** https://quickeeassignmentdp.vercel.app

## Stack
Plain HTML, CSS and ES modules. No framework, no bundler, no dependencies.

## Run locally
ES modules need an HTTP server (opening the file directly won't work):

```bash
npx serve .
# or: python3 -m http.server 3000
```

## Deploy (Vercel)
Push to GitHub, import the repo on vercel.com, leave Framework Preset as "Other", leave build command and output directory empty, deploy.

## Structure
```
index.html
css/style.css
js/data.js    products, coupons, banks (pure data)
js/state.js   bag, coupon, order, localStorage, price maths
js/app.js     rendering, routing, events
```

## What's covered
- Listing: 12 products, image/brand/name/price/MRP/discount %, sort (price both ways, discount), category + price filters, variant sheet, live bag count, skeleton loader, empty state.
- Bag: quantity stepper, variant change, remove, full price breakdown, free delivery above ₹999 else ₹49 with "Add ₹X more" nudge, empty state.
- Coupons: 6 coupons (flat and percentage with cap), Available / Unavailable with reasons, one at a time, manual entry with clear errors, best offer tag.
- Checkout: saved address, change or add one, sticky summary (bottom bar on mobile, side panel on desktop), UPI / Card / Net banking / COD (under ₹5,000), Pay button with exact amount, disabled until valid, processing state, double-tap guard.
- Success: animated tick, order ID, amount, method, date/time, items, ETA. "Continue shopping" clears the bag.
- Extras kept cheap: mock failure (`fail@upi`) with retry.
- Bag and coupon persist in localStorage.

## Mock payments
No card data is stored or sent anywhere, and card fields are never written to localStorage. Use `fail@upi` as the UPI ID to see the failure path.
