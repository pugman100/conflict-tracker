# Decisions

"Owner" means the owner asked for it. "Claude" means Claude chose it and told the owner, who has not objected. "Technical" means an implementation choice.

## Product

| Decision | By |
| --- | --- |
| For the public, starting with a working prototype | Owner |
| Phone-format web app first, app stores possibly later | Owner |
| No server and no server backup | Owner |
| Age comes from birth month and year, never the day | Claude, answering the brief's request for a suggestion |
| Gender choices: Woman, Man, Non-binary, Prefer not to say | Claude |
| Topics, triggers and endings allow several answers | Claude |
| "Not sure" added to "Who started it?" | Claude |
| "Unmet expectations" sits just under "Lack of respect" | Owner |
| "Other" with a short text field in "Who was it with?" The typed text is what the reports show. | Owner; reporting detail by Claude |
| "Are you satisfied?" instead of "Are you happy with it?" | Owner |
| Privacy note text, with the backup card directly below it | Owner's text, one grammar fix and the card's position by Claude |
| PDF export with a date range, full log and reports, introduced as something to share with, for example, a therapist | Owner |
| PDF header: "Conflict Tracker" larger, and "Report" (not "Argument report") on the next line | Owner |
| iPhone banner with three steps: Share, Add to Home Screen, Add | Owner, from screenshots of their own phone |
| Home Screen label is "Conflicts", because the full name is cut off under the icon | Claude |

## Design

The owner asked for a clean, modern, uncluttered and "designed" look, with good use of positive and negative space.

| Colour | Hex | Use |
| --- | --- | --- |
| Stormcloud | `#4F6367` | Background on every screen (owner's choice), headings on cards |
| Beige | `#EEF5DB` | Text on the background, main buttons outside cards |
| Columbia Blue | `#B8D8D8` | Selected answers, links on the background |
| Weldon Blue | `#7A9E9F` | Secondary details and chart bars |
| Sunset Orange | `#FE5F55` | Main actions, and the outline and tick on selected answers |

- Cards, answer buttons and lists stay light on the dark background.
- The owner found the first selected state too subtle and the first Next button hard to see. Keep both strong. See the [current Next button](assets/survey-next-button.png).
- The font is Plus Jakarta Sans, bundled with the app so that no font service is contacted. Icons are simple line icons. The app icon is two speech bubbles.

## Technical

- React, TypeScript and Vite, with Dexie on IndexedDB for storage and `vite-plugin-pwa` for installing and offline use.
- `HashRouter`, because GitHub Pages cannot rewrite routes. The Vite `base` is `/conflict-tracker/`. Change it if the repository is renamed or a custom domain is added.
- jsPDF builds the report on the device and is loaded only when needed.
- GitHub Pages is set to deploy from GitHub Actions (Settings > Pages > Source).
- Browser storage belongs to the web address. Moving the app to another address, such as another GitHub account's Pages site or a custom domain, leaves existing users' entries behind unless they save a backup first and restore it at the new address.
