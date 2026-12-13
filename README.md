# Hisaab Barabar (concept: Split with Friends)

*Dosti pakki, kharcha apna apna.*

A fun, friends-style web app to split expenses on a group trip. Create a group, add friends, add expenses, see who owes whom and the fewest payments to settle up. Built for phones.

**Live:** https://hisab-barabar-two.vercel.app/

**Status:** Phase 1 (version 1) is built. Data is saved in this browser only. Login, sharing between phones and UPI come in later phases (see docs/BUILD_PLAN.md).

## Try it
Double-click `index.html`. Nothing to install. (Or serve the folder with any simple web server.)

## Folders
- `index.html`: the front door of the app
- `css/`: styles (follow design/DESIGN.md)
- `js/`: `logic.js` (money rules), `storage.js` (saving), `auth.js` (Google sign-in), `config.js` (public settings), `app.js` (screens)
- `docs/`: PRD, build plan, API plan, acceptance checks
- `design/`: DESIGN.md, screen pictures, research
- `tests/`: test results, screenshots, and `logic.test.js` (run with `node tests/logic.test.js`)

Start with [docs/PRD.md](docs/PRD.md), [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md) and [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

## Google sign-in (optional)
Sign-in is off until you set a Google client ID in `js/config.js`. Without one, the app opens straight to your groups. See docs/DEPLOY.md.
