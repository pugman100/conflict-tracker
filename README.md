# Conflict Tracker

A private, phone-first web app for logging arguments and other conflicts, and reflecting on what causes them.

- **Live app:** https://pugman100.github.io/conflict-tracker/
- **Privacy:** there is no server. Everything is stored on the user's device (IndexedDB in the browser).

## Develop

```sh
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Stack

React + TypeScript + Vite, Dexie (IndexedDB) for on-device storage, vite-plugin-pwa so the app can be installed to the home screen. The web code is kept platform-neutral so it can later be wrapped with Capacitor for the App Store and Google Play.
