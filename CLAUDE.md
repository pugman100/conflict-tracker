# Conflict Tracker: start here

A private, phone-first web app for logging arguments and reflecting on what causes them.
Live at https://pugman100.github.io/conflict-tracker/. In this file and in `docs/`, "the owner" is the person who runs the project (GitHub: `pugman100`).

## Read before working

| File | What it holds |
| --- | --- |
| [docs/spec.md](docs/spec.md) | The owner's original brief, the app as built, and the user profile and data definitions |
| [docs/backlog.md](docs/backlog.md) | What is defined but not built, known limits, and open questions |
| [docs/decisions.md](docs/decisions.md) | Product, design and technical decisions, and who made them |
| [docs/history.md](docs/history.md) | Log of requests and what shipped |

Status on 2026-12-29: plan steps 1 to 3 are built and live, and so are the later requests. Step 4 (testing on real phones, polish) is open.

When you ship something, update these files in the same change.

## Commands

```sh
npm ci
npm run dev      # local dev server, served under /conflict-tracker/
npm run build    # type check and production build
npm run lint     # oxlint
```

There are no automated tests. Earlier work was checked by running the app in a phone-sized browser with sample entries.

## Deploying

- Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. There is no staging site.
- Earlier work was pushed straight to `main`, with the owner's knowledge that changes go live that way.
- The app is an auto-updating PWA, so a phone usually needs one reload to show a new version.

## How the owner wants to work

- **Always tell the owner when a change is live**, after the deploy has finished, with the link. This is a standing request.
- Show the owner a preview of larger visual changes first. They asked for this on the iPhone banner, and wanted nothing published until they said "go".
- The owner gives feedback in short rounds, often with phone screenshots. Use their wording for app text. If you fix grammar, say so.
- Say which small choices you made yourself, so the owner can change them.

## Rules that must hold

- **No server, no accounts, no analytics.** User data never leaves the device unless the user shares a file themselves. Do not add a dependency or feature that sends data out.
- Never ask for a full birth date. A nickname is always acceptable.
- Existing users have data in IndexedDB and in backup files. Add a new Dexie version for schema changes, and keep version 1 backups restorable.
- Answer choices are stored as their display text. Renaming one in `src/options.ts` splits old and new entries in the reports unless you migrate the stored data.
- This repository is public. Keep personal details, real entries and real backup files out of it.

## Code map

- `src/db.ts`: data model and database. `src/options.ts`: all answer choices.
- `src/screens/`: one file per screen. `NewConflict.tsx` is the survey, for both new and edited entries.
- `src/stats.ts`: counts, timeline and rankings, used by the Stats screen and the PDF.
- `src/pdf.ts`: the PDF report. `src/backup.ts`: backup and restore. `src/shareFile.ts`: share sheet or download.
- `src/components/InstallBanner.tsx`: the iPhone Home Screen steps.
- `src/index.css`: all styling, with the palette as variables at the top.
