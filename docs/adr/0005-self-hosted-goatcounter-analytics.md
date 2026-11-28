# Analytics: a self-hosted GoatCounter, fed by our own requests

GitHub Pages keeps no visitor logs, so to see how Quizzer is used we count visits and game events with [GoatCounter](https://www.goatcounter.com), run by us next to the online-play server rather than as a hosted service. We chose GoatCounter because it is open source, a single small container with SQLite, and uses no cookies or browser storage. It tells unique visits apart on the server "using a non-identifiable hash" (its README), not with anything stored in the browser.

`src/ui/analytics.ts` sends GoatCounter's `/count` parameters itself (`p`, `t`, `r`, `e`, `s`) with `navigator.sendBeacon`, instead of loading GoatCounter's `count.js`. `count.js` always sends `location.search`, which for invite links (`?room=ABCDE`) is a Room code. Ours sends the visit as `/` or `/invite`, and never a query string. It also means no extra script for the service worker to cache.

What is counted:

| Name | When |
| --- | --- |
| `/` | the app opens |
| `/invite` | the app opens from an invite link (the Room code isn't sent) |
| `open-installed-app` | the app opens as the installed Home Screen app (counted as well as the visit) |
| `solo-start-level-N` | a single-player game starts at Level N |
| `solo-finish-won`, `solo-finish-lost` | a single-player game reaches Game Over |
| `solo-quit` | a single-player game is left before Game Over |
| `online-create-room`, `online-join-room` | Create a room / Join tapped |
| `online-start` | the Host starts an online game (once per game) |
| `online-finish` | an online game reaches Game Over (once per Human in it) |

Event names are fixed strings. Never put Contestant names, typed Answers or Room codes in them.

## Consequences

Counting is off unless the build sets `VITE_GOATCOUNTER_URL`, which only `.github/workflows/deploy.yml` does, so local development, tests and forks send nothing. Automated browsers (`navigator.webdriver`) are skipped.

Ad blockers that block GoatCounter by name or by the `/count` path will hide some visitors, so the numbers are a lower bound. Offline plays (from the installed app) aren't counted, because a beacon sent offline is dropped.

The server isn't deployed by this repo: `thewahlstedts-genai` runs it, the same way it runs the online-play server. `docs/analytics-server.md` has the setup. Until it's running, beacons fail silently and nothing breaks.

Because we build the requests ourselves, a GoatCounter upgrade that changes `/count`'s parameters would silently stop counting. Check the dashboard after upgrading the container.
