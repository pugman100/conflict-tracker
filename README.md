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

## Project documents

- [Specification](docs/spec.md): the original brief, the app as built, and the data definitions
- [Backlog](docs/backlog.md): what is planned but not built, and known limits
- [Decisions](docs/decisions.md) and [history](docs/history.md)
- [CLAUDE.md](CLAUDE.md): starting point for Claude or anyone else taking over the work
