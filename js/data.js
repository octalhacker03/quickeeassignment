export const CATS = ['Hardware', 'Snacks', 'Home', 'Toys', 'Wear', 'Stationery'];

export const PRODUCTS = [
  { id: 1, brand: 'Sputnik & Co', name: 'Dead Satellite Dish', cat: 'Hardware', price: 2499, mrp: 3999, emoji: '🛰️', bg: '#7cc6ff', vlabel: 'Size', variants: ['Small', 'Large'] },
  { id: 2, brand: 'RockHaus', name: 'Meteorite Paperweight', cat: 'Home', price: 899, mrp: 1499, emoji: '☄️', bg: '#ffb3d9', vlabel: 'Weight', variants: ['50g', '100g', '250g'] },
  { id: 3, brand: 'Chillnaut', name: 'Astronaut Ice Cream', cat: 'Snacks', price: 249, mrp: 399, emoji: '🍦', bg: '#c8ff2e', vlabel: 'Flavour', variants: ['Strawberry', 'Vanilla', 'Choco'] },
  { id: 4, brand: 'LiftOff', name: 'Rocket Lamp', cat: 'Home', price: 1799, mrp: 2999, emoji: '🚀', bg: '#ffd23f', vlabel: 'Colour', variants: ['Red', 'White'] },
  { id: 5, brand: 'Lunar & Wax', name: 'Moon Dust Candle', cat: 'Home', price: 599, mrp: 999, emoji: '🌕', bg: '#e8e0ff', vlabel: 'Scent', variants: ['Vanilla', 'Cedar'] },
  { id: 6, brand: 'Zorp', name: 'Alien Plush', cat: 'Toys', price: 799, mrp: 1299, emoji: '👽', bg: '#9dffb0', vlabel: 'Colour', variants: ['Green', 'Purple'] },
  { id: 7, brand: 'RedPlanet', name: 'Mars Rover Toy', cat: 'Toys', price: 3499, mrp: 5499, emoji: '🤖', bg: '#ff9a7a', vlabel: 'Model', variants: ['Standard', 'Solar'] },
  { id: 8, brand: 'Saturnware', name: 'Orbit Mug', cat: 'Home', price: 449, mrp: 699, emoji: '🪐', bg: '#ffe0a3', vlabel: 'Colour', variants: ['Black', 'White'] },
  { id: 9, brand: 'Tailwind', name: 'Comet Hoodie', cat: 'Wear', price: 2299, mrp: 3999, emoji: '🧥', bg: '#a3e4ff', vlabel: 'Size', variants: ['S', 'M', 'L', 'XL'] },
  { id: 10, brand: 'Debris', name: 'Space Junk Sticker Pack', cat: 'Stationery', price: 149, mrp: 299, emoji: '🛸', bg: '#ffb3d9', vlabel: 'Pack', variants: ['10 stickers', '25 stickers'] },
  { id: 11, brand: 'StarGaze', name: 'Backyard Telescope', cat: 'Hardware', price: 6999, mrp: 9999, emoji: '🔭', bg: '#c8ff2e', vlabel: 'Lens', variants: ['70mm', '90mm'] },
  { id: 12, brand: 'Cosmograph', name: 'Star Map Poster', cat: 'Stationery', price: 399, mrp: 799, emoji: '⭐', bg: '#ffd23f', vlabel: 'Size', variants: ['A3', 'A2'] },
];

export const COUPONS = [
  { code: 'WELCOME100', title: 'Welcome aboard', desc: '₹100 off your first haul.', type: 'flat', value: 100, min: 499, expiry: '2027-06-30' },
  { code: 'SAVE15', title: '15% off', desc: '15% off, up to ₹300.', type: 'pct', value: 15, cap: 300, min: 999, expiry: '2027-02-28' },
  { code: 'FLAT200', title: 'Flat ₹200 off', desc: 'Flat ₹200 off on bigger bags.', type: 'flat', value: 200, min: 1499, expiry: '2027-03-31' },
  { code: 'MEGA25', title: 'Mega orbit sale', desc: '25% off, up to ₹750.', type: 'pct', value: 25, cap: 750, min: 2999, expiry: '2027-01-31' },
  { code: 'FLAT500', title: 'Big spender', desc: 'Flat ₹500 off orders above ₹5,999.', type: 'flat', value: 500, min: 5999, expiry: '2027-04-30' },
  { code: 'LAUNCH10', title: 'Launch week', desc: '10% off, up to ₹200.', type: 'pct', value: 10, cap: 200, min: 299, expiry: '2026-11-30' },
];

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'];
export const BANKS = ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank', 'Kotak', 'Bank of Baroda'];
export const ALL_BANKS = [...BANKS, 'Punjab National Bank', 'Canara Bank', 'Union Bank', 'IDFC First', 'Yes Bank', 'IndusInd Bank', 'Federal Bank'];
