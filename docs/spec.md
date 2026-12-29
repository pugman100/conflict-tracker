# Specification

## 1. Original brief

The owner's brief from the start of the project, with only layout and spelling tidied. Later requests changed some of it; section 2 describes the app as it is now.

> **Conflict and argument tracker**
>
> In the heat of an argument it can be hard to remember how we got there, how it started. After, it can be even harder to remember the details, but reflecting on the argument will often help you heal and avoid future conflicts.
>
> This app will help you log your arguments, sort the details, and hopefully give you some valuable insight about yourself and your relationships.
>
> This app will not collect your personal information, just name, age, gender. You can even enter a false name. To record a conflict you just answer 6 questions. The app will help you remember and give you an overview of past conflicts.
>
> **Data to collect on user:** Name. Age and birth month (or suggest another way to get their age without asking directly for their birthdate). Gender.
>
> **Record a new argument (survey)**
>
> 1. When did it happen? Today / Yesterday / Choose date
> 2. What was the argument about? Money / Unmet expectations / Love interests / Contracts/agreements / Lack of respect / Lack of time and attention / Division of work / Who gets to decide / Differing values / Old grievances
> 3. Who was it with? Spouse/domestic partner / Boyfriend/girlfriend / Friend / Colleague / Boss / Shop employee / Telephone seller / Neighbour
> 4. Who started it? I started it / The other party started it
> 5. Do you know what might have triggered it? (A trigger is not what the argument is about, but contributes to the argument happening.) Stress / Tiredness / Hunger / Alcohol/drugs / Hormones
> 6. Did your argument reach a resolution? Are you happy with it? Do you think the other party is satisfied? How did the argument end? The other party left / I left / We made an agreement / Sex/intimacy / We went to sleep / Physical altercation / Police or other authorities were called
>
> **Notes:** User can add notes. No size limit.
>
> **Archive:** Access to all previously recorded arguments.
>
> **Stats:** Arguments this week. This month. Last month. Increasing/decreasing.
>
> **Reports:** Timeline/dates/arguments (line graph). Causes of arguments (ranked list by number). With whom (ranked list by number).

The owner added these requirements when the plan was agreed:

- The audience is the public. The first goal is a working prototype.
- It starts as a phone-format web app, built in this repository and served by GitHub Pages. The owner is considering an app store launch later.
- Privacy is important: no server backup of data. The owner wants automatic backup on the user's own device (for example to Files), to protect data if the app is deleted or the phone is reset.

## 2. The app as built

Checked against the code on 2026-12-29.

### Profile (user definition)

Asked on first open and editable in Settings. All fields are required.

| Field | Stored as | Rule |
| --- | --- | --- |
| Name or nickname | `name` | Any text. The app says a nickname is fine. |
| Gender | `gender` | Woman, Man, Non-binary, Prefer not to say |
| Birth month and year | `birthMonth` (1 to 12), `birthYear` | Never the day. The youngest birth year offered is the current year minus 13. |
| Age | Not stored | Worked out from birth month and year |

The name is shown on Home and on the PDF, and age in Settings. **Age and gender do not feed any insight yet.**

There is one profile per device. There are no accounts, roles or logins.

### Survey

One question per screen, with a progress bar. The same screens are used for editing.

| Step | Question | Answers | Required |
| --- | --- | --- | --- |
| 1 | When did it happen? | Today, Yesterday, Choose a date (no future dates) | Yes |
| 2 | What was it about? | Many: Money, Love interests, Contracts/agreements, Lack of respect, Unmet expectations, Lack of time and attention, Division of work, Who gets to decide, Differing values, Old grievances | At least one |
| 3 | Who was it with? | One: Spouse/domestic partner, Boyfriend/girlfriend, Friend, Colleague, Boss, Shop employee, Telephone salesperson, Neighbour, Other (optional text, up to 40 characters) | Yes |
| 4 | Who started it? | One: I started it, The other party started it, Not sure (preselected) | No |
| 5 | What might have triggered it? | Many: Stress, Tiredness, Hunger, Alcohol/drugs, Hormones | No |
| 6 | How did it end? | Yes/No: Did it reach a resolution? Are you satisfied? Do you think the other party is satisfied? Then many: The other party left, I left, We made an agreement, Sex/intimacy, We went to sleep, Physical altercation, Police or other authorities were called | No |
| 7 | Anything else? | Notes, no length limit | No |

### Stored entry

The `Conflict` type in `src/db.ts`, in the IndexedDB database `conflict-tracker`, version 1.

| Field | Meaning |
| --- | --- |
| `id` | Automatic number |
| `date` | Local date, `YYYY-MM-DD` |
| `topics`, `triggers`, `endings` | Lists of the chosen answers, stored as display text |
| `withWhom` | The chosen answer, or the text typed under Other. "Other" if left blank. |
| `startedBy` | `me`, `other`, `unsure`. `both` is allowed in the data but the survey does not offer it. |
| `resolved`, `happyWithOutcome`, `otherSatisfied` | `true`, `false`, or `null` for not answered |
| `notes` | Free text |
| `createdAt`, `updatedAt` | ISO timestamps |

### Screens

- **Home:** greeting, total count, a button to record, a link to the most recent entry, and a reminder when a backup is due.
- **Archive:** all entries grouped by month, newest first. Tap one to view, edit or delete it. Has the "Share as PDF" button.
- **Stats:** counts for this week (from Monday), this month and last month. The trend compares the last 30 days with the 30 days before. A line chart covers 12 weeks or 12 months. Ranked lists cover topics, people and triggers.
- **Share as PDF:** choose This month, Last month, Last 3 months, This year, All time or Custom. The PDF has a summary, a timeline chart, ranked topics, people, triggers and endings, and every entry with its notes, oldest first. It is made on the device. See the [sample](assets/sample-report.pdf), made from invented data.
- **Settings:** profile, privacy note, backup, and a request to the browser to keep the data.
- **iPhone banner:** steps for adding the app to the Home Screen, shown on iPhone and iPad until dismissed, and never in the installed app. See it [closed](assets/iphone-banner-closed.png) and [open](assets/iphone-banner-steps.png).

### Backup

- "Save backup" makes a JSON file and opens the share sheet, or downloads the file if sharing isn't available.
- "Restore from backup" checks the file, asks for confirmation, then replaces all entries on the device. The profile is replaced too if the file has one.
- The Home reminder shows when there are entries but no backup, or when an entry has changed since a backup that is more than a week old.
- File format: `{ format: "conflict-tracker-backup", version: 1, exportedAt, profile, conflicts }`. The file is not encrypted.
