# Форма (Forma) — interactive template gallery


**English** · [Русский](README.ru.md)

[Open the gallery](https://l0s33r.github.io/psy-booking-demo/)

15 static demos. Filter cards by niche, save favourites in the current tab and share direct example links. All prices, orders and bookings are fictional. No requests are submitted anywhere.

- Food — coffee shop and pizzeria.
- Auto — dealership and tyre service.
- Leisure — gaming lounge, mountain tours, fitness and ceramics.
- Services — photo studio, residential development, grooming and the [original English-language online-booking sandbox](https://l0s33r.github.io/psy-booking-demo/booking.html).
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

GitHub Pages publishes `docs` from main without a build. The gallery and configurators are in `gallery.mjs`, styles in `gallery.css`, and illustrations in `art.mjs`. Local Manrope and Unbounded fonts are distributed under the OFL; licences are next to their font files.
