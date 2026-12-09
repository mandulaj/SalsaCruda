# SalsaCruda

Mobile-first Cuban Salsa & Rueda de Casino figure catalog, animated body & footwork trainer, flashcard quiz, and spoken Rueda caller. Zero build step — pure HTML, CSS, and JavaScript.

Live at: **https://mandulaj.github.io/SalsaCruda/**

## Features (Stage 1)
- **66 Cuban Salsa / Rueda de Casino figures** across 4 levels (Basics, Level 2 Core, Level 3 Intermediate, Group Calls), with literal translations, aliases, starting hand-holds, clickable prerequisites, and Leader/Follower `1-2-3` / `5-6-7` breakdowns.
- **My Figures**: Tap to mark figures as *Learning* or *Solid*, rename figures to match your school's terminology, add personal notes, attach your own class video URLs, or add brand-new custom figures.
- **Salsa Beat Trainer**: Drift-free Web Audio API synthesizer with 2-3 / 3-2 Son Clave, Conga Tumbao, Cowbell, and optional Count Tick. Adjustable tempo (100–210 BPM) synced live to each figure's count breakdown.
- **Offline & Portable**: Works offline as a PWA (Add to Home Screen) and supports JSON backup/restore.

## Running Locally
Open `index.html` directly in any browser, or run a local static server:
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000` (or host directly via GitHub Pages).
