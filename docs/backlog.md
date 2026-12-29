# Backlog

Checked against the code on 2026-12-29. Nothing here is started.

## Asked for by the owner, not built

### 1. Automatic backup on the device
The owner wants backups to happen by themselves, for example to Files, so data survives deleting the app or resetting the phone. Today backup is manual, with a reminder on Home. A web app on a phone cannot silently write to Files, so the agreed approach is to do this in the store app (item 2).

### 2. App Store and Google Play version
The owner is considering this; it is not a commitment. The proposed route is to wrap the existing web code with Capacitor, which is why the code avoids anything tied to one platform. Capacitor is not installed yet. It would need developer accounts, store listings, a privacy policy and native backup.

### 3. Testing on real phones, and polish
This is the last step of the agreed plan. Everything was tested only in a phone-sized desktop browser, and the owner has given feedback from their iPhone. There is no record of a test on Android, or of the share sheet, backup and restore being checked on a real phone.

### 4. Insight about yourself and your relationships
The brief hopes the app gives "valuable insight". It currently shows counts and rankings only. The profile screen says the details "help the app give you insight", but age and gender are not used. What the insights should be has not been defined, so ask the owner first.

## Known limits

- **PDF text:** the PDF uses a built-in font that covers Western European letters only. Emoji and scripts or letters outside that set, such as Cyrillic or the Polish "Ł", print as wrong characters, including in notes and names. Fixing it means embedding a font.
- **Backup files and PDFs are not encrypted.** Anyone who gets the file can read it.
- **No app lock.** Anyone who can open the phone's browser can open the app.
- **Deleting an entry or editing the profile** does not trigger the backup reminder.
- **No automated tests.**

## Ideas and open questions, not requested

- "Both of us" as an answer to "Who started it?". The data model, detail screen and PDF already support it; the survey does not offer it.
- Search or filters in the Archive.
- Support information for people who record a physical altercation or police involvement.
- Languages other than English.
