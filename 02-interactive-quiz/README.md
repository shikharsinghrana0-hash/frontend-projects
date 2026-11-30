# 02 — Interactive Quiz Application (Easy)

- **Live Demo**: https://shikharsinghrana0-hash.github.io/interactive-quiz/
- **Repository**: https://github.com/shikharsinghrana0-hash/interactive-quiz

A fast, keyboard-accessible frontend quiz application with topic selection, configurable timers, instant answer feedback, and a detailed post-quiz review.

## Features
- **Configurable Sessions**: Filter by topic (`Mixed Challenge`, `HTML & Accessibility`, `Modern CSS`, `JavaScript & DOM`), question count (`5`, `8`, `12`), and per-question timer (`20s`, `30s`, `Untimed`).
- **Accessible Radio Question Cards**: Native `<fieldset>` + `<legend>` radio groups paired with keyboard shortcuts (`1`–`4` to select, `Enter` to check/advance).
- **Pause & Safe Quit Confirmation**: Native `<dialog closedby="closerequest">` prevents accidental quiz exits by placing `autofocus` on `Keep Playing`.
- **Results Ring & Question Review**: SVG score gauge, streak and average-time metrics, missed-question filter, and `localStorage` personal best tracking.
- **Light & Dark Theme**: Automatic OS preference matching with a two-state header toggle.

## Run Locally
Open `index.html` directly in a browser, or run any static server:
```sh
python3 -m http.server 8002
```
