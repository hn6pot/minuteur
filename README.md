# minuteur

An interval timer for the phone: N series of a fixed length, five beeps before each change, a flash and a vibration when a new series starts, and a fanfare at the end.

**Use it:** https://hn6pot.github.io/minuteur/ — on a phone, use "Add to Home Screen" to get an app icon. It works offline once opened.

- Set the interval (10 s to 5 min) and the number of series (1 to 50).
- Save your usual sessions with a name in the side drawer (☰). They stay on the device.
- The screen stays on while the timer runs, and a running session survives closing the page.

## Develop

```bash
npm test
npm run serve   # http://localhost:8642
```

Plain HTML, CSS and ES modules, no dependency, no build. See `CLAUDE.md` for the rules and `docs/specs/` for the design.

MIT licence.
