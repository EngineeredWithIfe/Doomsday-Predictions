# Avengers: Doomsday — Prediction Board

A separate, mobile-first fan prediction board for Avengers: Doomsday.

## Features

- Free-text predictions, not fixed multiple-choice answers.
- Five MVP predictions, Secret Wars setup, deaths, safest character, and wild predictions.
- Post-movie scorecard and actual-MVP section.
- Per-category reset controls.
- Automatic local browser saving with submit timestamps.
- JSON export/import for sharing predictions across devices.
- Release countdown to December 18, 2026.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Storage

Responses are stored in `localStorage` on the visitor's browser. Automatic cross-device syncing is not possible on a static GitHub Pages site. Use the Export/Import JSON controls to transfer predictions between phones or laptops.
