// The app. Each tab is a function that returns its screen; state lives in S.
import { PETS, SERVICES, VISITS, MENU, PLACE, DIRECTIONS, WORK, WORK_NOTE, HOURS, ICON, price, petName, money, wa, clock, dayName, openNow, nextDays, shortDate, slots, timeline, cart, orderText } from './shop.js';
import { MAP } from './map.js';

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ROOMS = [
  ['house', 'House', 'Come on in', 'Tap a room to see where your pet eats, plays and sleeps.', 'book', 'Book a stay'],
  ['kitchen', 'Kitchen', 'Breakfast at eight', 'We serve the food you pack, at the times you write down.', 'book', 'See prices'],
  ['play', 'Playroom', 'Play until they flop', 'Small groups, matched by size and nerve.', 'visit-times', 'Playgroup times'],
  ['cafe', 'Pet café', 'Visitors at one', 'See your own pet for free, or spend an hour with ours.', 'visit', 'Book a visit'],
  ['bath', 'Bathroom', 'Bubbles at two', 'Warm water, mild soap and a duck to supervise.', 'book', 'Add a bath'],
  ['salon', 'Salon', 'A trim at four', 'Brush, clip, nails and one bow.', 'book', 'Add a groom'],
  ['attic', 'Attic', 'Lights out at eight', 'Real beds under the roof and a lamp left on low.', 'book', 'Book a night'],
];
const TABS = [['home', 'Home', 'M4 11 12 4l8 7v9H4zM10 20v-6h4v6'], ['visit', 'Visit', 'M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3'], ['book', 'Book', 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5'], ['places', 'Find us', 'M12 21c-4-5-7-8-7-12a7 7 0 0 1 14 0c0 4-3 7-7 12zM12 6.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1 0-5z'], ['cart', 'Cart', 'M3 9h18l-2 11.5H5zM8 9l3-6M16 9l-3-6']];
const BG = { home: '#cbdaf0', visit: '#f2c09c', times: 'night', menu: '#f2c09c', book: '#88bbb2', cart: '#f7d89a', places: '#cdd1a5' };
const week = nextDays(7), S = { room: 'house', pet: 'small', nights: 3, from: 1, kind: 0, day: 0, slot: null, people: 2, tday: new Date().getDay() };
if (!slots(VISITS[0], week[0]).length) S.day = 1;

const on = v => `aria-pressed="${!!v}"`, plus = (d, l) => `<button class="plus" data-do="${d}" aria-label="Add ${l}">+</button>`;
const step = (k, v, l) => `<div class="qty"><button data-do="step ${k} -1" aria-label="Fewer ${l}">−</button><span>${v}</span><button data-do="step ${k} 1" aria-label="More ${l}">+</button></div>`;
const petChips = () => `<div class="chips swipe">${PETS.map(p => `<button data-do="set pet ${p[0]}" ${on(S.pet === p[0])}>${p[1]}</button>`).join('')}</div>`;
const seg = a => `<div class="seg">${[['visit', 'Book a time'], ['visit-times', 'Timetable'], ['visit-menu', 'Café menu']].map(([h, t]) => `<button data-do="go ${h}" ${on(h === a)}>${t}</button>`).join('')}</div>`;

const VIEW = {
  home() {
    const r = ROOMS.find(r => r[0] === S.room), now = new Date(), h = now.getHours() + now.getMinutes() / 60, open = HOURS.filter(x => x.id !== 'chat' && x.id !== 'desk' && x.d[now.getDay()].length);
    return `<section class="room"><img src="img/${r[0]}.webp" alt="${r[1]} in the dollhouse"><div class="say"><b>${r[2]}</b>${r[3]}<br><a class="btn small" href="#${r[4]}">${r[5]}</a></div>
      <div class="chips swipe" style="margin-inline:0">${ROOMS.map(x => `<button data-do="set room ${x[0]}" ${on(x === r)}>${x[1]}</button>`).join('')}</div></section>
      <h2>What do you need?</h2><div class="tiles"><a href="#book" style="--c:#88bbb2"><b>Stay</b>From RM 55 a night</a><a href="#visit" style="--c:#f7d89a"><b>Visit</b>Free for your own pet</a><a href="#visit-menu" style="--c:#f2c09c"><b>Café</b>Drinks and pet treats</a><a href="#places" style="--c:#cdd1a5"><b>Find us</b>Valencia, Sungai Buloh</a></div>
      <h2>Fresh from the salon</h2><div class="frames swipe">${WORK.map(w => `<figure><img src="${w.src}" alt="${w.alt}" width="800" height="1000"><figcaption><b>${w.name}</b>${w.about}</figcaption></figure>`).join('')}</div><p class="tiny">${WORK_NOTE}</p>
      <h2>Today at the house</h2><div class="rows">${open.map(x => { const c = x.d[now.getDay()].find(([a, b]) => h < b); return `<a href="#visit-times"><div><b>${x.name}</b><small>${!c ? 'Finished for today' : h >= c[0] ? `On now, until ${clock(c[1])}` : `Starts at ${clock(c[0])}`}</small></div><span aria-hidden="true">›</span></a>`; }).join('')}</div>`;
  },
  visit() {
    const k = VISITS[S.kind], d = week[S.day], l = slots(k, d); if (!l.includes(S.slot)) S.slot = l[0] ?? null;
    return `<h1>Come and visit</h1>${seg('visit')}<div class="card"><div class="kind">${VISITS.map((v, i) => `<button data-do="kind ${i}" ${on(i === S.kind)}><b>${v.name}, ${v.price ? money(v.price) : 'free'}</b>${v.about}</button>`).join('')}</div>
      <h2>Day</h2><div class="chips swipe" style="margin-inline:-20px;margin-top:0;padding-inline:20px">${week.map((x, i) => `<button data-do="set day ${i}" ${on(i === S.day)} ${slots(k, x).length ? '' : 'disabled'}>${i ? shortDate(x) : 'Today'}</button>`).join('')}</div>
      <h2>Time</h2><div class="chips">${l.map(t => `<button data-do="set slot ${t}" ${on(t === S.slot)}>${clock(t)}</button>`).join('')}</div>
      <div class="step2"><b>People</b>${step('people', S.people, 'people')}<span class="sum2">${money(k.price * S.people)}</span></div><button class="btn" data-do="addvisit" ${S.slot === null ? 'disabled' : ''}>Add visit to cart</button></div>`;
  },
  times() { const n = new Date(), t = n.getDay(); return `<h1>Timetable</h1>${seg('visit-times')}<div class="chips swipe" style="margin-bottom:12px">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-do="set tday ${d}" ${on(d === S.tday)}>${dayName(d)}</button>`).join('')}</div>${timeline(S.tday, S.tday === t ? n.getHours() + n.getMinutes() / 60 : 0)}<p style="margin-top:14px">Bars run from 7 am to 9 pm. The line is now.</p>`; },
  menu() { return `<h1>Café menu</h1>${seg('visit-menu')}${['For you', 'For pets'].map(w => `<h2>${w}</h2><div class="rows">${MENU.filter(m => m.who === w).map(m => `<div><div><b>${m.name}</b></div><strong>${money(m.price)}</strong>${plus('menu ' + m.id, m.name)}</div>`).join('')}</div>`).join('')}`; },
  book() {
    return `<h1>Book for your pet</h1><p>Who is coming?</p>${petChips()}
      <h2>Overnight stay</h2><div class="card"><div class="chips swipe" style="margin:0 -20px;padding-inline:20px">${week.map((x, i) => `<button data-do="set from ${i}" ${on(i === S.from)}>${i ? shortDate(x) : 'Today'}</button>`).join('')}</div>
      <div class="step2"><b>Nights</b>${step('nights', S.nights, 'nights')}<span class="sum2">${money(price('stay', S.pet) * S.nights)}</span></div><button class="btn" data-do="addstay">Add stay to cart</button></div>
      <h2>Other services</h2><div class="rows">${SERVICES.slice(1).map(s => { const v = price(s.id, S.pet); return `<div><div><b>${s.name}</b><small>${s.about}</small></div><strong>${money(v)}</strong>${plus('svc ' + s.id, s.name)}</div>`; }).join('')}</div>`;
  },
  cart() {
    if (!cart.count) return `<h1>Your cart</h1><div class="card"><p>Nothing here yet. Add a stay, a visit or a groom and it will wait for you here.</p><a class="btn" href="#book">Book a stay</a></div>`;
    return `<h1>Your cart</h1><div class="card">${cart.items.map((i, n) => `<div class="line"><div><b>${esc(i.name)}</b><small>${esc(i.note)}</small></div><div class="qty"><button data-do="qty ${n} -1" aria-label="Remove one ${esc(i.name)}">−</button><span>${i.qty}</span><button data-do="qty ${n} 1" aria-label="Add one ${esc(i.name)}">+</button></div><strong>${money(i.price * i.qty)}</strong></div>`).join('')}
      <p class="total"><span>Total</span><b>${money(cart.total)}</b></p><a class="btn wa" style="margin:0" href="${wa(orderText())}" target="_blank" rel="noopener">${ICON.wa}Send on WhatsApp</a><button class="link" data-do="copy">Copy the order instead</button><p style="font-size:14px;text-align:center">You only pay after we confirm your dates.</p></div>`;
  },
  places() { return `<h1>Find us</h1><p>${openNow()}</p><div class="appmap">${MAP}</div><div class="card"><h2>Valencia, Sungai Buloh</h2><p class="addr">${PLACE.address}</p><p>Drop-off and pick-up every day, 7 am to 8 pm.</p><a class="btn" href="${DIRECTIONS}" target="_blank" rel="noopener">Get directions</a><a class="btn wa" href="${wa('Hi Thimble House! How do I get to you?')}" target="_blank" rel="noopener">${ICON.wa}Message us</a></div><p class="tiny">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Thimble House is a sample business: its name, prices and hours are placeholders.</p>`; },
};
const ROUTE = { home: 'home', visit: 'visit', 'visit-times': 'times', 'visit-menu': 'menu', book: 'book', cart: 'cart', places: 'places' };
const here = () => ROUTE[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
function draw(fresh) {
  const v = $('#view'), k = ROUTE[here()], y = v.scrollTop, sw = [...v.querySelectorAll('.swipe')].map(e => e.scrollLeft), f = document.activeElement?.dataset?.do;
  v.classList.toggle('still', !fresh); v.innerHTML = VIEW[k]();
  $('.phone').classList.toggle('night', BG[k] === 'night'); $('.phone').style.setProperty('--bg', BG[k] === 'night' ? 'var(--night)' : BG[k]);
  if (fresh) v.scrollTop = 0; else { v.scrollTop = y; v.querySelectorAll('.swipe').forEach((e, i) => { e.scrollLeft = sw[i] || 0; }); if (f) [...v.querySelectorAll('[data-do]')].find(e => e.dataset.do === f)?.focus({ preventScroll: true }); }
  tabs();
}
function tabs() { const t = here().split('-')[0], l = cart.items.find(i => i.id === cart.last); $('#strip').hidden = !cart.count || t === 'cart'; $('#strip').innerHTML = `<span><b>${l ? esc(l.name) : 'Your cart'}</b>${l ? 'Just added. ' : ''}${cart.count} in cart</span><strong>${money(cart.total)}</strong>`; $('#tabs').innerHTML = TABS.map(([id, n, d]) => `<a href="#${id}" ${id === t ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}${id === 'cart' && cart.count ? `<b>${cart.count}</b>` : ''}</a>`).join(''); }
let tid; const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tid); tid = setTimeout(() => { e.hidden = true; }, 2000); };
const put = i => cart.add(i);

const DO = {
  go: h => { location.hash = h; return 1; }, set: (k, v) => { S[k] = isNaN(v) ? v : +v; S.fresh = 0; }, step: (k, n) => { S[k] = Math.min(k === 'people' ? 8 : 30, Math.max(1, S[k] + +n)); },
  kind: i => { S.kind = +i; if (!slots(VISITS[i], week[S.day]).length) S.day = week.findIndex(d => slots(VISITS[i], d).length); },
  menu: id => { const m = MENU.find(m => m.id === id); put({ id: 'm-' + id, name: m.name, note: 'Café', price: m.price }); },
  svc: id => { const s = SERVICES.find(s => s.id === id); put({ id: `s-${id}-${S.pet}`, name: s.name, note: petName(S.pet), price: price(id, S.pet) }); },
  addstay: () => { const d = shortDate(week[S.from]); put({ id: `stay-${S.pet}-${d}`, name: 'Overnight stay', note: `${petName(S.pet).toLowerCase()}, from ${d}`, price: price('stay', S.pet), qty: S.nights }, 'Stay added to cart'); },
  addvisit: () => { const v = VISITS[S.kind], w = `${shortDate(week[S.day])}, ${clock(S.slot)}`, n = S.people; put(v.price ? { id: `v-${v.id}-${w}`, name: v.name, note: w, price: v.price, qty: n } : { id: `v-${v.id}-${w}-${n}`, name: v.name, note: `${w}, ${n} ${n > 1 ? 'people' : 'person'}`, price: 0 }, 'Visit added to cart'); },
  qty: (n, k) => { const i = cart.items[n]; cart.set(i.id, i.qty + +k); },
  copy: () => { navigator.clipboard.writeText(orderText()).then(() => toast('Order copied'), () => toast('Could not copy')); return 1; },
};
$('.phone').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const [f, ...a] = b.dataset.do.split(' '); if (!DO[f](...a)) draw(); });
addEventListener('hashchange', () => draw(true));
$('#wa').innerHTML = ICON.wa; Object.assign($('#wa'), { href: wa('Hi Thimble House! I have a question about '), target: '_blank', rel: 'noopener' });
draw(true);
