# between. / Booking engineering sandbox

**[Open the interactive demo](https://l0s33r.github.io/psy-booking-demo/)** · [Original engineering case (source repository)](https://github.com/l0s33r/psy-booking) · [Checks](https://github.com/l0s33r/psy-booking-demo/actions)

> Synthetic appointments only. This is a separate, static teaching/portfolio environment, not a consultation service. There are no real bookings, names, contact details, payments, credential fields, external integrations, or production data.

## Try it

1. Select Client A, a fictional day, a 60- or 80-minute interval and an available start time.
2. Hold the slot for 15 **simulated** minutes. Confirm or cancel the mock appointment using the Shared state panel.
3. Switch to Client B. Its older calendar snapshot can still show a time as available; a write-time check refuses the conflicting hold. Refresh to see the current revision.
4. Click **Run a double-booking scenario** to demonstrate the whole stale-view race in one action. Advance the virtual clock to expire a hold. Reset the sandbox or reload to start fresh.

The trace records the requested operation and authoritative revision. It is only displayed in the current browser document and disappears on reload. Separate tabs, browser contexts and devices have independent simulations.

## Engineering case

The original public project is a multi-channel appointment booking application: HTML/CSS/JavaScript website, PHP availability API, Python conversation flows and shared SQLite storage. Its implementation validates booking intervals at confirmation and uses a database constraint/transaction to protect against simultaneous bookings. The calendar uses a revision and request sequencing to avoid showing obsolete availability. For implementation details, see the linked source repository.

This demo is **an independent model** of those engineering concepts, not a deployment of the original system. It intentionally avoids using any original production asset, configuration, schedule, identity, domain, webhook, API or contact address.

| Concept | Observable simulation |
| --- | --- |
| Stale availability | Clients A and B retain separate snapshots with a visible revision; refresh explicitly |
| Reservation correctness | Every hold validates the full requested interval against working windows, fixture blocks and active holds/bookings |
| Collision prevention | One synchronous authoritative in-memory operation accepts a hold; overlapping attempts return an explicit conflict |
| Session length | 60- and 80-minute slots, including overlaps and working-window boundaries |
| Lifecycle | Available → held → confirmed; cancellation/expiry release the interval |
| Isolation | Local in-memory state only; reload and different tabs do not share a server |

The mock engine is not the production SQLite code, not a database transaction, not a distributed lock, and not a proof of production concurrency correctness. The fixture clock is not real time; it advances only through a button. No actual appointment mechanism, health information, messages, analytics, payment flows, or credentials are present.

## Architecture

```text
docs/index.html + style.css      responsive presentation
docs/app.mjs                    two UI snapshots + trace
docs/engine.mjs                 synthetic booking state machine
tests/engine.test.mjs           deterministic interval/lifecycle tests
tests/browser.mjs               actual Chromium browser smoke tests
```

Static GitHub Pages serves only `docs/`. No third-party scripts, web fonts, network APIs, persistent browser storage, or forms collecting personal information. Local web assets and a restrictive content security policy (`connect-src 'none'`) keep the app independent of any production service. The page is clearly labeled a demo and marked noindex to prevent confusion with a real booking service.

## Local development

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
# Visit http://127.0.0.1:8765
node --test tests/engine.test.mjs
```

Run the same browser flow as CI (Node 22+, Python 3.11+, Chromium):
```sh
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install chromium
node tests/browser.mjs
```

The CI test runs against a separate loopback server with synthetic inputs. It verifies reserve/confirm/cancel, stale-view conflict, expiry, interval duration, separate browser-context isolation, no outbound requests, no storage, and layout at desktop, tablet and mobile widths.
