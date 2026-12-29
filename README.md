# Форма (Forma) — interactive template gallery


**English** · [Русский](README.ru.md)

[Open the gallery](https://l0s33r.github.io/psy-booking-demo/)

15 responsive single-page websites. Filter cards by niche, save favourites in the current tab and share direct example links. All prices, orders and bookings are fictional. No requests are submitted anywhere.

## Screenshots

![Desktop gallery with the coffee shop and car dealership previews](screenshots/gallery.jpg)

<p>
  <img src="screenshots/flora.jpg" width="32%" alt="Florist">
  <img src="screenshots/play.jpg" width="32%" alt="Gaming lounge">
  <img src="screenshots/booking.jpg" width="32%" alt="Online psychologist">
</p>

## Templates

- Food — coffee shop and pizzeria.
- Auto — dealership and tyre service.
- Leisure — gaming lounge, mountain tours, fitness and ceramics.
- Services — photo studio, residential development, grooming and an online psychology practice.
- Shops — flowers, vinyl and lighting.

## Local development

Node.js 22+, Python 3.11+ (`python` and `python3` commands), Chromium.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Run the checks in a separate terminal.

```sh
npm test
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install chromium
node tests/browser.mjs
```

Browser tests start a separate server on port 8770. In the prepared cloud environment, use `PLAYWRIGHT_BROWSERS_PATH=0 node tests/browser.mjs` with system Chromium.

## Site structure

GitHub Pages serves `docs` from `main` without a build. Open [the coffee shop](https://l0s33r.github.io/psy-booking-demo/?site=brew) or use any site ID in the query. Old hash links still work. The [original booking sandbox](https://l0s33r.github.io/psy-booking-demo/booking.html) remains separate.

- `sites.mjs` defines the brands, content and prices. `features.mjs` adds schedules, guides and comparisons.
- `gallery.mjs` renders the gallery and landing pages. `gallery.css` defines the layouts. `order.mjs` handles local bookings and carts.
- `legal.mjs` provides printable samples. These are fictional examples, not production legal documents. Contact addresses use the reserved .example domain.
- All 45 AI-generated photos are local WebP files in `images/`. The locally hosted fonts include their OFL licences.
