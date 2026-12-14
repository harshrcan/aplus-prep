# CompTIA A+ Prep (220-1201 + 220-1202)
https://harshrcan.github.io/aplus-prep/


A simple, phone-first CompTIA A+ study app. Static site, no build step. Two tabs:

- **Learn**: 28 days (Days 1–14 Core 1, Days 15–28 Core 2). Each day has the explanation, exam traps, key terms and a summary map. Flashcards with spaced repetition, plus decks for ports, acronyms, Windows and Linux commands.
- **Test**: quick test, fix-my-mistakes, test one day, 18 help-desk tickets, and 4 timed mock exams scored on the 100–900 scale.

533 questions (multiple choice, choose two/three, type-the-answer, ordering and matching), each with an explanation.

## Install on your phone
Open the GitHub Pages link in Safari (iPhone) or Chrome (Android), then Share → Add to Home Screen (iPhone) or menu → Install app (Android).

## Saving and sync
Progress saves on the device (`aplus-prep-v1` in localStorage). Cloud sync:
- **On GitHub Pages / home screen:** name + password account (no email). Supabase tables `ap_players` / `ap_sessions` (RLS on, no policies) reached only through the `ap_register`, `ap_login`, `ap_load`, `ap_save`, `ap_logout` functions. The key in `js/core.js` is a publishable key.
- **As a claude.ai artifact:** syncs to the signed-in Claude account automatically (artifact `db`, per-person doc).
- Save codes (Me → Data) move progress anywhere without an account.

## Files
- `js/data/core1-*.js`, `core2-*.js` lessons · `decks.js` flashcards · `tickets.js` scenarios
- `js/core.js` state, sync, SRS, scoring · `js/engine.js` question runner and flashcards · `js/pages.js` Learn/Test pages and router · `css/style.css` phone-first styles
- `sw.js` offline cache (bump `VERSION` after changes) · `manifest.webmanifest` install info

Not affiliated with CompTIA.
