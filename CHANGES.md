# What changed (button fixes)

## Root cause
Most buttons opened forms or showed "saved" messages but stored nothing. The Cases, Contacts,
Calendar and Documents screens showed fixed sample data, so nothing you added ever appeared.

## Fixes
- New shared data layer: `lib/store/practiceStore.ts` (saved in the browser, works on Vercel with no database).
- Quick Add (Time / Matter / Contact / Document) now saves real records with validation.
- Cases: live list, change stage, set deadline, delete, time entries, "Log Time" preselects the matter.
- Contacts: live list, working Email / Call links, delete, "View matters" jumps to that client.
- Calendar: NEW "New Event" button, mark done, delete, correct day numbers, overdue labels.
- Documents: real file upload, working Download, delete, Pending Review status.
- Dashboard + sidebar numbers are computed from your data instead of fixed text.
- Global search (top bar button or Ctrl/Cmd+K) now searches matters, contacts, documents, deadlines.
- Timer "Log" pre-fills the hours and resets the timer after saving.
- Billing: "Download PDF" now makes a real PDF (it used to save HTML); Print works in the browser.
- Client portal: real file picker; chat and checklist are kept when you switch tabs; client picker works.

## Safety fixes (important)
- The AI route and the portal used to mark documents VERIFIED with invented results when Gemini
  was unavailable. Now they save the file as "Pending review" and never fake a result.
- The portal "E2EE" badge was changed to "SAVED LOCALLY" because messages are not encrypted.

## Things this build does NOT change (see the chat summary)
- License key is validated in the browser and the master key is shown on the activation page.
- Login passwords are stored in the browser (demo-grade).
- Data is per browser; use the existing /api/clients + Postgres for shared cloud storage.
- Desktop (Tauri) printing was not tested.
