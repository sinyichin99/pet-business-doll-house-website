import { CAST } from './pets.js';
import { PETS, SERVICES, VISITS, MENU, PLACE, DIRECTIONS, WORK, WORK_NOTE, ICON, price, petName, money, wa, clock as at, dayName, openNow, nextDays, shortDate, slots, timeline, cart, orderText } from './shop.js';
import { MAP } from './map.js';
import { doll } from './heads.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const EXTRAS = [{ id: 'bath', name: 'Bath and dry' }, { id: 'groom', name: 'Full groom' }, { id: 'ride', name: 'Pick-up from home' }];
const ROOM = { kitchen: 'the kitchen', play: 'the playroom', bath: 'the bath', salon: 'the salon', attic: 'the attic' };
const DOES = { kitchen: 'eating', play: 'bouncing', bath: 'in the bubbles', salon: 'getting a bow', attic: 'fast asleep' };

// ---- signs swing in as their room arrives ----
const signs = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.35 });
$$('.sign').forEach(s => signs.observe(s));

// ---- header: steps aside going down, returns going up ----
let last = scrollY;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) > 6) { $('#bar').classList.toggle('away', y > last && y > 300 && !$('#menu').classList.contains('show')); last = y; } }, { passive: true });
const menu = v => { $('#menu').classList.toggle('show', v); $('#burger').setAttribute('aria-expanded', v); };
$('#burger').onclick = () => menu(!$('#menu').classList.contains('show'));
$('#menu').onclick = () => menu(false);
addEventListener('keydown', e => e.key === 'Escape' && menu(false));

// ---- dollhouse controls ----
$('#cast').innerHTML = CAST.map(c => `<button id="go-${c.id}" type="button"><b>${c.name}</b><span>${DOES[c.room]}</span></button>`).join('');
const onMove = (id, room) => { $(`#go-${id} span`).textContent = DOES[room]; if (window.dollhouse) $('#said').textContent = `${CAST.find(c => c.id === id).name} is in ${ROOM[room]}.`; };
const setNight = v => { $('#night').setAttribute('aria-pressed', v); $('#night').textContent = v ? 'Lights on' : 'Lights out'; };
const onShot = id => { $('#map').classList.toggle('off', id === 'top'); $$('#map a').forEach(a => { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
new IntersectionObserver(([e]) => $('#map').classList.toggle('gone', e.isIntersecting || e.boundingClientRect.top < 0)).observe($('#rest'));
document.fonts.load('40px Bagel').catch(() => 0).then(() => import('./stage.js')).then(({ startStage }) => {
  const s = window.dollhouse = startStage({ canvas: $('#view'), backdrop: $('#stage'), story: $('#story'), tag: $('#tag'), onMove, onShot, onNight: setNight });
  $('#cast').onclick = e => { const b = e.target.closest('button'); if (!b) return; s.send(b.id.slice(3)); };
  $('#night').onclick = () => { const v = $('#night').getAttribute('aria-pressed') !== 'true'; setNight(v); s.night(v); };
  $('#tidy').onclick = () => { s.tidy(); $('#said').textContent = 'Everyone is back where they started.'; };
}).catch(e => { console.error(e); document.documentElement.classList.add('nogl'); });

const nod = el => { el.classList.remove('nod'); void el.getBoundingClientRect(); el.classList.add('nod'); };

// ---- WhatsApp links and icons ----
$$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$$('.wa').forEach(a => a.insertAdjacentHTML('afterbegin', ICON.wa)); $$('[data-icon]').forEach(e => { e.innerHTML = ICON[e.dataset.icon]; });
$('#now').textContent = openNow();
let tid; function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tid); tid = setTimeout(() => { e.hidden = true; }, 2200); }
$$('.count').forEach(c => { const i = $('#' + c.dataset.for), fix = v => Math.min(+i.max, Math.max(1, Math.round(v) || 1)); c.onclick = e => { const n = +e.target.dataset.n; if (n) { i.value = fix(+i.value + n); i.dispatchEvent(new Event('input', { bubbles: true })); } }; i.onchange = () => { i.value = fix(+i.value); }; });
const num = i => Math.min(+i.max, Math.max(1, Math.round(+i.value) || 1));
const chips = (el, list, on, pick) => { el.innerHTML = list.map(([v, t, off]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(on)}"${off ? ' disabled' : ''}>${t}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.v); }; };

// ---- visits ----
const week = nextDays(7), V = { kind: VISITS[0], day: 0, slot: null };
if (!slots(V.kind, week[0]).length) V.day = 1;
$('#v-kind').innerHTML = VISITS.map((v, i) => `<label for="vk-${v.id}"><input type="radio" name="vkind" id="vk-${v.id}" value="${v.id}"${i ? '' : ' checked'}><span>${v.name}, ${v.price ? money(v.price) + ' each' : 'free'}</span><small>${v.about}</small></label>`).join('');
function visit() {
  const day = week[V.day], list = slots(V.kind, day); if (!list.includes(V.slot)) V.slot = list[0] ?? null;
  chips($('#v-day'), week.map((d, i) => [i, i ? shortDate(d) : 'Today', !slots(V.kind, d).length]), V.day, v => { V.day = +v; visit(); });
  chips($('#v-slot'), list.map(t => [t, at(t)]), V.slot, v => { V.slot = +v; visit(); });
  const n = num($('#v-people')); $('#v-add').disabled = V.slot === null;
  $('#v-sum').innerHTML = V.slot === null ? 'No times left that day' : `${shortDate(day)}, ${at(V.slot)}<b>${money(V.kind.price * n)}</b>`;
}
$('#v-kind').onchange = e => { V.kind = VISITS.find(v => v.id === e.target.value); if (!slots(V.kind, week[V.day]).length) V.day = week.findIndex(d => slots(V.kind, d).length); visit(); };
$('#v-people').addEventListener('input', visit); visit();
$('#v-add').onclick = () => { const when = `${shortDate(week[V.day])}, ${at(V.slot)}`, n = num($('#v-people')); put(V.kind.price ? { id: `v-${V.kind.id}-${when}`, name: V.kind.name, note: when, price: V.kind.price, qty: n } : { id: `v-${V.kind.id}-${when}-${n}`, name: V.kind.name, note: `${when}, ${n} ${n > 1 ? 'people' : 'person'}`, price: 0 }); };
$('#menu-list').innerHTML = ['For you', 'For pets'].map(w => `<h4>${w}</h4>` + MENU.filter(m => m.who === w).map(m => `<p><span>${m.name}</span><b>${money(m.price)}</b><button type="button" class="plus" data-m="${m.id}" aria-label="Add ${m.name} to cart">+</button></p>`).join('')).join('');
$('#menu-list').onclick = e => { const m = MENU.find(m => m.id === e.target.dataset.m); if (m) put({ id: 'm-' + m.id, name: m.name, note: 'Café', price: m.price }); };

// ---- timetable ----
let tday = new Date().getDay();
function table() { const now = new Date(), today = now.getDay(); chips($('#t-days'), [1, 2, 3, 4, 5, 6, 0].map(d => [d, dayName(d) + (d === today ? ' (today)' : '')]), tday, v => { tday = +v; table(); }); $('#t-rows').innerHTML = timeline(tday, tday === today ? now.getHours() + now.getMinutes() / 60 : 0); }
table();

// ---- our work ----
$('#work-list').innerHTML = WORK.map(w => `<figure><img src="${w.src}" alt="${w.alt}" width="800" height="1000" loading="lazy"><figcaption><b>${w.name}</b>${w.about}</figcaption></figure>`).join(''); $('#work-note').textContent = WORK_NOTE;

// ---- prices: one pet at a time ----
let pet = PETS[0][0];
function prices() {
  chips($('#p-pets'), PETS.map(p => [p[0], `${p[1]}<small>${p[2]}</small>`]), pet, v => { pet = v; prices(); });
  $('#p-list').innerHTML = SERVICES.map(s => { const n = cart.items.find(i => i.id === `s-${s.id}-${pet}`)?.qty; return `<li><div><b>${s.name}</b><small>${s.about}</small></div><strong>${money(price(s.id, pet))}</strong><button type="button" data-s="${s.id}" class="${n ? 'has' : ''}" aria-label="Add ${s.name} for a ${petName(pet).toLowerCase()} to cart">${n ? `Added ${n}` : 'Add'}</button></li>`; }).join('');
}
$('#p-list').onclick = e => { const id = e.target.dataset.s; if (!id) return; const s = SERVICES.find(s => s.id === id); put({ id: `s-${s.id}-${pet}`, name: s.name, note: petName(pet), price: price(s.id, pet) }); $(`#p-list [data-s=${id}]`).focus({ preventScroll: true }); };

// ---- where we are ----
$('#map-art').innerHTML = MAP; $('#addr').textContent = PLACE.address; $('#go-map').href = DIRECTIONS;

// ---- stay planner ----
$('#who').innerHTML = PETS.map(([k, n], i) => `<label for="who-${k}"><input type="radio" name="who" id="who-${k}" value="${k}"${i ? '' : ' checked'}>${n}<small>${money(price('stay', k))} a night</small></label>`).join('');
$('#extras').innerHTML = EXTRAS.map(x => `<label for="x-${x.id}"><input type="checkbox" id="x-${x.id}" value="${x.id}"><span>${x.name}</span><small></small></label>`).join('');
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
$('#from').min = day(); $('#from').value = day(nextDays(8)[7]);
let stay;
function ticket() {
  const who = $('[name=who]:checked').value, n = num($('#nights')), name = $('#pname').value.trim(), pet = petName(who).toLowerCase();
  for (const x of EXTRAS) { const v = price(x.id, who), i = $('#x-' + x.id); i.disabled = v === null; if (v === null) i.checked = false; i.parentNode.lastElementChild.textContent = money(v); }
  const [y, m, d] = $('#from').value.split('-').map(Number), when = y ? `${shortDate(new Date(y, m - 1, d))} to ${shortDate(new Date(y, m - 1, d + n))}` : 'Pick an arrival date';
  const ex = EXTRAS.filter(x => $('#x-' + x.id).checked).map(x => ({ id: `s-${x.id}-${who}`, name: x.name, note: petName(who), price: price(x.id, who) }));
  stay = y ? [{ id: `stay-${who}-${$('#from').value}-${name}`, name: 'Overnight stay', note: `${name ? name + ', ' : ''}${pet}, from ${shortDate(new Date(y, m - 1, d))}`, price: price('stay', who), qty: n }, ...ex] : null;
  const lines = [[`${n} ${n > 1 ? 'nights' : 'night'}, ${pet}`, n * price('stay', who)], ...ex.map(x => [x.name, x.price])];
  $('#t-name').textContent = name || 'your ' + pet; $('#t-when').textContent = when;
  $('#t-lines').replaceChildren(...lines.map(([a, b]) => { const r = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = money(b); r.append(t, v); return r; }));
  $('#t-total').textContent = money(lines.reduce((a, l) => a + l[1], 0));
}
$('#form').addEventListener('input', () => { ticket(); nod($('#ticket')); }); ticket();
$('#form').onsubmit = e => { e.preventDefault(); if (!stay) { $('#from').focus(); return; } stay.forEach(i => { if (cart.items.some(x => x.id === i.id)) cart.set(i.id, i.qty || 1); else cart.add(i); }); showCart(true); if (!wide.matches) toast('Stay added to cart'); };

// ---- cart ----
const wide = matchMedia('(min-width: 1000px) and (min-aspect-ratio: 1/1)'), panel = $('#cart');
// On a computer the cart is a panel that stays open beside the page. On a phone it is a sheet.
function showCart(added) {
  if (panel.open || (added && !wide.matches)) return;
  if (!wide.matches) { panel.showModal(); return; }
  const f = document.activeElement; panel.show(); document.body.classList.add('cart-open'); if (added) f?.focus({ preventScroll: true });
}
const hideCart = () => { panel.close(); $('#cart-open').focus({ preventScroll: true }); };
panel.addEventListener('close', () => document.body.classList.remove('cart-open'));
wide.addEventListener('change', () => panel.open && panel.close());
function put(i) { cart.add(i); showCart(true); if (!wide.matches) toast(`${i.name} added`); $('#cart-list .new')?.scrollIntoView({ block: 'nearest' }); }
const text = (tag, t, c) => { const e = document.createElement(tag); e.textContent = t; if (c) e.className = c; return e; };
function drawCart() {
  const n = cart.count; $('#cart-n').textContent = n; $('#cart-n').hidden = !n; $('#cart-open').setAttribute('aria-label', `Open cart, ${n} ${n === 1 ? 'item' : 'items'}`);
  $('#cart-end').hidden = !n; $('#quick-cart').hidden = !n; $('#quick-book').hidden = !!n; $('#quick-cart').textContent = `Cart (${n}), ${money(cart.total)}`; prices();
  $('#cart-list').replaceChildren(...(n ? cart.items.map(i => {
    const r = text('div', '', i.id === cart.last ? 'line new' : 'line'), t = text('div', ''), q = text('div', '', 'qty'); t.append(text('b', i.name), text('small', i.note));
    for (const [s, k] of [['−', -1], ['', 0], ['+', 1]]) { if (!k) { q.append(text('span', i.qty)); continue; } const b = text('button', s); b.type = 'button'; b.setAttribute('aria-label', `${k < 0 ? 'Remove one' : 'Add one'} ${i.name}`); b.onclick = () => cart.set(i.id, i.qty + k); q.append(b); }
    r.append(t, q, text('strong', money(i.price * i.qty))); return r;
  }) : [text('p', 'Nothing here yet. Tap Add on any service and it will show up here.', 'empty')]));
  $('#cart-total').textContent = money(cart.total);
  $('#cart-send').href = wa(orderText()); $('#cart-copy').textContent = 'Copy the order instead';
}
$('#cart-send').target = '_blank'; $('#cart-send').rel = 'noopener';
cart.on(drawCart); $('#cart-open').onclick = () => panel.open ? hideCart() : showCart(); $('#quick-cart').onclick = () => showCart(); $('#cart-close').onclick = hideCart;
panel.onclick = e => { if (e.target === panel && !wide.matches) panel.close(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && panel.open && wide.matches) hideCart(); });
$('#cart-copy').onclick = async () => { try { await navigator.clipboard.writeText(orderText()); $('#cart-copy').textContent = 'Copied'; } catch { $('#cart-copy').textContent = 'Could not copy'; } };

// ---- heads over the footer fence, watching the pointer ----
const HEADS = [['cat', 150, 1], ['dog', 600, 1.12], ['pup', 1010, 1]];
$('#peek').innerHTML = HEADS.map(([k, x, s]) => `<g transform="translate(${x - 200 * s * 0.8} ${28}) scale(${s * 0.8})"><g class="pk">${doll(k).replace(/<g fill="#fff"[\s\S]*?<\/g>/, '')}</g></g>`).join('');
const pk = $$('.pk');
addEventListener('pointermove', e => { const r = $('#peek').getBoundingClientRect(); if (r.top > innerHeight || r.bottom < -200) return; const u = (e.clientX - r.left) / r.width * 1200; pk.forEach((g, i) => { const d = u - HEADS[i][1], n = Math.max(0, 1 - Math.abs(d) / 320); g.style.transform = `translate(${Math.max(-14, Math.min(14, d / 24))}px, ${34 - n * 44}px) rotate(${Math.max(-7, Math.min(7, d / 60))}deg)`; }); }, { passive: true });
pk.forEach(g => { g.style.transform = 'translateY(34px)'; g.style.transformOrigin = '200px 300px'; });
