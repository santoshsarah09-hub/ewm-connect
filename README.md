# EWM Connect

Free teachings from Eternal Word Ministry: videos and notes, in English and Nepali, with a Give button on every lesson. A sister app to AGC Connect, with Eternal Word Ministry branding.

Works in any phone browser. iPhone: open in Safari, Share, Add to Home Screen. Android: open in Chrome, menu, Install app.

## What is in it
- **Teachings:** each course shows its lessons in order. A lesson has a YouTube video (Unlisted videos work), the main passage and other passages (they open in YouVersion: NASB 1995 in English, NNRV in Nepali), notes, and a Mark done button. Finished lessons get a check mark and the course shows how many are done.
- **Support line and Give button on every lesson:** opens the giving section of eternalwordministry.com in a new tab, then shows a thank-you.
- **Handouts:** a lesson with a `handout` value shows a Download handout button. Put the PDF in the `handouts/` folder and write its path (for example `handouts/foundations-4-safe-in-his-love.pdf`) in the lesson's `handout` column, or paste a full https link. The About tab also links the app guide PDF in `guide/`.
- **Give tab** and **About tab** (website, YouTube, WhatsApp prayer, books, how to add the app to the Home Screen).
- **English and Nepali:** the button at the top right. Nepali labels were drafted by Claude and need a Nepali reader's check. Lesson text shows in Nepali only where a Nepali version is filled in.
- **Works on slow or no internet:** the app, the lessons and the notes are saved on the phone after the first visit. Videos need internet and only load when someone taps play, to save data.
- **Pastor-only lessons (optional):** set `audience` to `pastors` and set a PIN. Honest limit: the PIN only keeps casual visitors out. Anything in the sheet can be read by someone who knows where to look, so never put pastor names, photos or private details in it.

## Where the lessons come from
1. **The Google Sheet** "EWM Connect - Lessons" in Drive (Executive Assistant Workspace / EWM Connect (Teachings App)). Tabs: Lessons, Settings, How to add a lesson. Once the sheet is published to the web, the app reads it, so adding a row adds a lesson. No code changes.
2. **`data/lessons.json`** in this repo: the starter lessons, used until the sheet is published, and as a backup if the sheet can't be reached.

### Publishing the sheet (one time)
In the sheet: File > Share > Publish to web > Entire document > Comma-separated values (.csv) > Publish. Copy the link and paste it into `sheetPubUrl` in `data/config.json` (or send it to Claude). Only what is in the sheet becomes readable; your Drive stays private.

## Settings
`data/config.json`, and the Settings tab of the sheet (the sheet wins):
- `give_url`: where every Give button goes. Today it is the Give section on eternalwordministry.com. When the giving account in Eternal Word Ministry's name is ready, change this one value.
- `support_line`, `thank_you` (and `_ne` Nepali versions).
- `pastor_pin_sha256`: the SHA-256 of the pastor PIN. Empty means pastor-only lessons are hidden.

## Updating the app code
When `app.js` or `style.css` change, raise the `?v=` number in `index.html` and `VERSION` (and the file names) in `sw.js`, so phones pick up the new copy.

## Hosting
GitHub Pages, from the `main` branch, root folder. Free.
