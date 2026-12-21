# Canteen Qin
Food ordering website based on the Bootstrap-style structure in the supplied `index.html` and `style.css`.

## Files
- `index.html` — navbar, home hero, about, menu, order form, footer
- `style.css` — green and white styling, responsive layout
- `script.js` — menu data, category filters, cart quantity and WhatsApp order summary

## Run
Keep all three files in the same folder and open `index.html` in a browser. You can also use VS Code Live Server.

## Menu images
The menu currently uses clearly marked image placeholders. Replace each `.menu-image-placeholder` element in `index.html` generation (inside `renderMenu` in `script.js`) with an `<img>` element when you have the food photos. Set `src` to your image path, for example `img/ayam-geprek.jpg`.

## WhatsApp
The form opens WhatsApp with a prepared order message. `https://wa.me/?text=...` opens the chat picker; to send directly to the canteen, change it to `https://wa.me/62XXXXXXXXXXX?text=...` with the shop's WhatsApp number in international format.
