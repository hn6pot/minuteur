# minuteur: rules

An interval timer for the phone, served as a static site by GitHub Pages from the root of `main` (https://hn6pot.github.io/minuteur/). No build step: the site is the files in the repo.

## Code

- English everywhere (files, code, comments, docs). The interface is English by default and French when the device is set to French (`js/i18n.js`; both languages must have the same keys).
- One responsibility per file, 200 lines at most (`tests/repo/rules.test.js`).
- Plain ES modules, no dependency. Pure logic (`format`, `schedule`, `strip`, `settings`, `presets`, `session`, `i18n`) never touches the DOM at import time, so Node can test it.
- Every new file under `css/`, `js/` or `icons/` goes into `SHELL` in `sw.js`, or the offline test fails. Bump `CACHE` in `sw.js` when a release must drop the old cache.

## Tests

- All tests under `tests/`, mirroring the code tree. `npm test` runs them (Node 24, `node --test`).
- To try the site locally: `npm run serve`, then open http://localhost:8642 (ES modules and the service worker need http, not `file://`).

## Changes

- Branch `feat/…` or `fix/…` in a worktree under `.worktrees/`, PR, squash merge after the owner's review. Merging to `main` publishes the site.
- Conventional Commits in English, authored as `hn6pot <22932896+hn6pot@users.noreply.github.com>`.
