# Thimble House

An original pet hotel website built around a 3D dollhouse. Plain HTML, CSS and JavaScript: no build step, and nothing loads from other sites.

Run it with any static server, then open http://localhost:8000

    python3 -m http.server 8000

| To change | Edit |
|---|---|
| Name, words, address in the footer, questions | `index.html` |
| WhatsApp number, prices, opening hours, café menu, address, currency | `js/shop.js` (used by the website and the app) |
| Photos in "Fresh from the salon" (samples for now: replace them with the team's own) | `WORK` in `js/shop.js`, files `img/work-*.webp` |
| Pets: names, colours, starting room | `CAST` in `js/pets.js` |
| Rooms and furniture | `js/house.js` |
| Camera and background colour per section | `SHOTS` in `js/stage.js` |

`index.html` is the website and `app.html` is the app. The cart sends the order as a WhatsApp message; it does not take payment. Until `WHATSAPP` is filled in, WhatsApp asks the visitor who to send it to. three.js (MIT) is in `vendor/`. The fonts, Bagel Fat One and Figtree, use the SIL Open Font License.

The map in `js/map.js` is drawn from OpenStreetMap data, so keep the credit line under it.
