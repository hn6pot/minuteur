# Interval timer: redesign and GitHub Pages: design

Date: 2026-11-29 · Status: approved 2026-11-29

## Intent

The owner uses an interval timer (N series of a fixed duration, beeps before each change) that a claude.ai conversation produced as an artifact. They want it on their phone as a normal website, with a more modern look, no "Test sound" button, and the ability to keep their usual sessions in memory.

## Goals

- Look A from the mockups: dark background, gradient ring around the time, a strip of marks under the ring for the series (done / current / to come), settings in two cards, round reset button + gradient main button.
- Series strip: fixed width, each series takes an equal share; the gap shrinks with the count (5 px up to 12, 3 px up to 24, 2 px beyond), readable up to 50.
- Saved sessions in a side drawer opened by ☰: each one has a name and its setting (e.g. "Gainage · 20 × 0:45"). Tap = load it. ✎ = rename or delete. "+ Save current settings" asks for a name in the drawer itself (empty name → the setting, "9 × 1:10").
- "Test sound" removed. Sound still unlocks on the first tap on Start.
- Published on GitHub Pages, addable to the phone's home screen with its own icon, and works offline once opened.

## Non-goals

- No work/rest intervals (Tabata-style), no accounts, no sync between devices.
- No change to the timing logic, the beeps, the flash, the vibration, the screen wake lock or the session restore: they carry over as they are.

## Anti-goals

- A slower or less reliable timer than today (beeps late, sound lost when the screen locks).
- Digits harder to read mid-effort than today.

## Constraints

- Saved sessions live in the phone's browser storage (localStorage). On iPhone, the home-screen app has its own storage, separate from Safari.
- Personal project rules: English code, one responsibility per file, all tests under `tests/`, Conventional Commits, repo `hn6pot/*`.
- GitHub Pages on a private repo needs a paid plan, so the repo is public (nothing personal in it).

## Approaches

1. **Plain HTML/CSS/JS split into ES modules, no build, Pages served from `main`** (chosen). Matches the existing code, nothing to install, the site is exactly the files in the repo.
2. A framework with a build (Vite, React): more tooling and a deploy step for one screen. Rejected.
3. Keep a single HTML file: simplest, but breaks the "one responsibility per file" rule and can't be tested. Rejected.

## Decided with the owner

- Look A. Side drawer for saved sessions (rather than chips). "Test sound" removed.

## Claude's calls (to check)

- **Language:** English by default, French when the phone is set to French (personal-project rule; the owner will see French).
- **Drawer while a session runs:** ☰ stays visible, but loading a session is only possible when the timer is stopped (avoids wiping a running session by mistake).
- **Home screen and offline:** a web manifest, an icon, and a small service worker that caches the files.
- **Repo:** `hn6pot/minuteur`, public, MIT, Pages from the root of `main`.
- **Tests:** `node --test` (no dependency) on the pure parts (time format, beep schedule, series strip gaps, saved-sessions store), plus a test that checks file sizes and that every test lives under `tests/`.

## Left to the builder

- Exact file split, icon drawing, colour values for the light theme (the screen stays dark).
