// Everything the business changes: prices, hours, places, WhatsApp. Shared by the website and the app.
export const WHATSAPP = ''; // your number, digits only with country code, e.g. 60123456789. Empty = WhatsApp asks who to send to.
export const money = n => n ? 'RM ' + n : 'Free';

export const PETS = [['small', 'Small dog', 'under 10 kg'], ['medium', 'Medium dog', '10 to 25 kg'], ['large', 'Large dog', 'over 25 kg'], ['cat', 'Cat', 'any size']];
export const petName = id => PETS.find(p => p[0] === id)[1];
// prices follow the order of PETS
export const SERVICES = [
  { id: 'stay', name: 'Overnight stay', about: 'Per night, meals and play included', unit: 'night', p: [65, 80, 100, 55] },
  { id: 'day', name: 'Day care', about: 'Drop off from 7 am, home by 8 pm', unit: 'day', p: [40, 50, 65, 35] },
  { id: 'bath', name: 'Bath and dry', about: 'Warm bath, towel, ears and paws', p: [45, 60, 85, 60] },
  { id: 'groom', name: 'Full groom', about: 'Bath, clip, nails and a bow', p: [90, 120, 160, 110] },
  { id: 'nails', name: 'Nails and brush', about: 'Twenty minutes, no bath', p: [20, 20, 25, 20] },
  { id: 'ride', name: 'Pick-up or drop-off', about: 'Each way, within 15 km', p: [25, 25, 25, 25] },
];
export const price = (id, pet) => SERVICES.find(s => s.id === id).p[PETS.findIndex(p => p[0] === pet)];

export const VISITS = [
  { id: 'own', name: 'See my own pet', about: '30 minutes in the café garden. Free once a day while they stay with us.', price: 0, hours: 'visit' },
  { id: 'cafe', name: 'Pet café visit', about: 'One hour with our resident pets. One drink per person included.', price: 25, hours: 'cafe' },
];
export const MENU = [
  { id: 'latte', name: 'Paw-print latte', price: 12, who: 'For you' }, { id: 'matcha', name: 'Iced matcha', price: 14, who: 'For you' }, { id: 'waffle', name: 'Bone-shaped waffle', price: 18, who: 'For you' },
  { id: 'pup', name: 'Puppy cream cup', price: 6, who: 'For pets' }, { id: 'cake', name: 'Pet birthday cupcake', price: 15, who: 'For pets' }, { id: 'broth', name: 'Chicken broth bowl', price: 9, who: 'For pets' },
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const every = (w, e = w) => [e, w, w, w, w, w, e]; // weekday hours, weekend hours
// hours per day, Sunday first: [open, close] in 24h, several pairs allowed, [] = closed
export const HOURS = [
  { id: 'desk', name: 'Drop-off and pick-up', c: '#f7d89a', d: every([[7, 20]]) },
  { id: 'visit', name: 'Visiting your own pet', c: '#f2c09c', d: every([[12, 14], [17, 19]], [[10, 13], [15, 18]]) },
  { id: 'cafe', name: 'Pet café', c: '#88bbb2', d: [[[9, 20]], [], [[10, 18]], [[10, 18]], [[10, 18]], [[10, 18]], [[9, 20]]] },
  { id: 'groom', name: 'Baths and grooming', c: '#cdd1a5', d: [[], ...Array(6).fill([[9, 17]])] },
  { id: 'play', name: 'Playgroup', c: '#e98d67', d: every([[11, 12.5], [16, 17.5]]) },
  { id: 'chat', name: 'WhatsApp replies', c: '#8da6cc', d: every([[8, 21]]) },
];
// Photos in "Our work". These are samples: swap in the team's own (800 x 1000) and change WORK_NOTE.
export const WORK = [
  { src: './img/work-pom-round.webp', name: 'Round face, short coat', about: 'Bath, clip and face trim', alt: 'Smiling ginger and white Pomeranian with a rounded face trim, sitting on a grooming table' },
  { src: './img/work-pom-soft.webp', name: 'Soft all-over trim', about: 'Bath, trim and nails', alt: 'Cream Pomeranian with a soft, even trim, sitting on a grooming table' },
  { src: './img/work-malamute.webp', name: 'Big coat, brushed out', about: 'Bath, blow-dry and brush', alt: 'Fluffy brown and white Alaskan Malamute sitting beside wrapped presents' },
];
export const WORK_NOTE = 'Sample photos to show the layout. The team’s own work goes here.';
export const PLACE = { name: 'Valencia, Sungai Buloh', address: '3A, Jalan Elitis Ira Dedaun, Valencia, Sungai Buloh' };
export const DIRECTIONS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(PLACE.address);
export const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export const clock = h => { const m = Math.round(h % 1 * 60), k = Math.floor(h) % 12 || 12; return k + (m ? ':' + String(m).padStart(2, '0') : '') + (h >= 12 ? ' pm' : ' am'); };
export const span = l => l.length ? l.map(([a, b]) => `${clock(a)} to ${clock(b)}`).join(', ') : 'Closed';
export const dayName = i => DAYS[i];
export const hours = (id, day) => HOURS.find(h => h.id === id).d[day];
export function openNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60, [[a, b]] = hours('desk', d.getDay());
  return h < a ? `Opens today at ${clock(a)}` : h < b ? `Open today until ${clock(b)}` : `Opens tomorrow at ${clock(hours('desk', (d.getDay() + 1) % 7)[0][0])}`;
}
export const nextDays = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
export const shortDate = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export function slots(visit, date) {
  const now = new Date(), step = visit.id === 'own' ? 0.5 : 1, out = [];
  for (const [a, b] of hours(visit.hours, date.getDay())) for (let t = a; t + step <= b; t += step) { const at = new Date(date); at.setHours(Math.floor(t), t % 1 * 60); if (at > now) out.push(t); }
  return out;
}
export const timeline = (day, now) => { // rows of bars from 7 am to 9 pm
  const x = h => (h - 7) / 14 * 100;
  return HOURS.map(r => `<div class="tl"><p><b>${r.name}</b><span>${span(r.d[day])}</span></p><div class="track">${r.d[day].map(([a, b]) => `<i style="left:${x(a)}%;width:${x(b) - x(a)}%;background:${r.c}"></i>`).join('')}${now > 7 && now < 21 ? `<u style="left:${x(now)}%"></u>` : ''}</div></div>`).join('');
};

// ---- cart ----
const KEY = 'thimble-cart-2', subs = [];
let items = [], last = '';
try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) items = v.filter(i => i && i.id && i.name && Number.isFinite(i.price) && i.qty > 0); } catch { /* private window */ }
export const cart = {
  get items() { return items; },
  get last() { return last; }, // what was added most recently
  get count() { return items.reduce((a, i) => a + i.qty, 0); },
  get total() { return items.reduce((a, i) => a + i.qty * i.price, 0); },
  add(i) { last = i.id; const e = items.find(x => x.id === i.id); if (e) e.qty = Math.min(30, e.qty + (i.qty || 1)); else items.push({ note: '', qty: 1, ...i }); save(); },
  set(id, q) { last = ''; items = items.map(i => i.id === id ? { ...i, qty: Math.min(30, q) } : i).filter(i => i.qty > 0); save(); },
  on(f) { subs.push(f); f(); },
};
function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private window */ } subs.forEach(f => f()); }
export const orderText = () => [`Hi Thimble House! I would like to book:`, ...items.map(i => `• ${i.qty} x ${i.name}${i.note ? ` (${i.note})` : ''}: ${money(i.price * i.qty)}`), `Total: ${money(cart.total)}`, 'Is this available?'].join('\n');
export const ICON = {
  wa: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.2A9.4 9.4 0 1 0 12 2.5z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M8.600 7.300c.5-.4 1-.2 1.200.3l.6 1.400c.1.400 0 .7-.8 1.500.7 1.500 1.700 2.400 3.200 3.100.7-.9 1-1.100 1.400-.900l1.500.7c.5.300.6.7.3 1.200-1.200 2-3.300 1.600-5.300.3-1.700-1.100-3-2.700-3.500-4.300-.4-1.500.2-2.600 1.400-3.300z" fill="currentColor"/></svg>',
  cart: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18l-2 11.5H5zM8 9l3-6M16 9l-3-6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>',
};
