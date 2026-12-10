# SalsaCruda

Mobile-first Cuban Salsa & Rueda de Casino figure catalog, animated body & footwork trainer, flashcard quiz, and spoken Rueda caller. Zero build step — pure HTML, CSS, and JavaScript.

Live at: **https://mandulaj.github.io/SalsaCruda/**

## Features
- **71 Cuban Salsa / Rueda de Casino figures** across 4 levels, checked against published descriptions (ruedawiki, rueda.casino, Wikibooks, Dance In Time, salsaselfie) with source links on every card; calls with no published reference are marked as such. Figures taught in the Tanzquotient (Zürich) Cuban salsa courses carry the course level (search "Salsa 2" to list them).
- **3D animated trainer**: every figure is a chain of half-bar building blocks (`data/blocks.js`) that drives both the step text and the animation — single couple or 4-couple Rueda circle, 3D or top view, slow motion (1× / ½× / ¼×).
- **Variants on one card**: Fly / Línea / Rolín / Los Tres, Setenta classic / con Alarde, Enchufla with or without partner change, Pelota uno / dos / tres.
- **Custom figures** are built from the same blocks, so they get a real animation.
- **My Figures**: Tap to mark figures as *Learning* or *Solid*, rename figures to match your school's terminology, add personal notes, attach your own class video URLs, or add brand-new custom figures.
- **Salsa Beat Trainer**: Drift-free Web Audio API synthesizer with 2-3 / 3-2 Son Clave, Conga Tumbao, Cowbell, and optional Count Tick. Adjustable tempo (100–210 BPM) synced live to each figure's count breakdown.
- **Song player**: build a playlist from YouTube links (single songs or whole playlists) and play it in an embedded player above the beat bar. Tap along on the beat and press "This is 1" to lock the count and the dancers to the song; the sync is remembered per song and follows pause, seek and slow motion. Needs a connection, and songs whose owner disabled embedding cannot be played.
- **Offline & Portable**: Works offline as a PWA (Add to Home Screen) and supports JSON backup/restore.

## TODO
Figures named in the Tanzquotient syllabus for which no public description was found — to be added once the steps are known (counts, who turns which way, hand holds):
- Jasmín
- Lazo
- Parte el brazo
- Ochenta y ocho
- Daiquiri
- Enróscate
- Familia complicada

## Running Locally
Open `index.html` directly in any browser, or run a local static server:
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000` (or host directly via GitHub Pages).
