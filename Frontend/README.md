# GauMilkCare

Smart Dairy & Cow Care Management

A React and Vite frontend for recording farm milk collections and tracking cows, artificial insemination (AI), pregnancy milestones and reminders. The application runs entirely in the browser and includes English, Hindi and Marathi.

## Run locally

Use Node.js 22.12+ or Node.js 24, npm and a current browser. Development and validation used Node 24 and Chrome.

From the workspace root, run the following commands.

```powershell
Set-Location Frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. `npm start` is also supported. In PowerShell environments that restrict npm.ps1, use `npm.cmd`. Use the same origin on later visits because a different host or port has separate browser storage.

## Try the app

The first visit opens Rajesh Patil's sample farm with 24 cows and 95 days of collection records. Sample dates are relative to first launch. They do not reset each day or on refresh.

- To try an empty farm, open the profile menu, log out and create a local account. Each farmer has a separate dataset.
- To return to the sample farm, use `rajesh@example.com` or `9876543210` with any test password of at least six characters.
- The sample includes both sessions for the launch day. Open the existing entry to edit it, or use a different day or an empty farm to add milk.
- Use Settings to change profile details and notification preferences. The globe switches language immediately. Use the moon or sun beside it to switch themes. Light mode is the default. The theme is saved on this browser across logins.
- The header bell opens recent notifications on desktop. On phones, use Alerts for the full list or More for pregnancy records, reports, profile and settings.

**Authentication is simulated.** Use fictional test data. Registration and login check local identity and form validity. Passwords are never stored or checked against credentials. Password changes and recovery simulate completion and send no email. Remember me keeps the mock session in local storage. Otherwise it is scoped to the browser tab.

Farm data, compressed cow photos, mock identities and preferences are stored locally in the current browser. Clearing site data erases them. Browser storage limits apply, especially with photos. There is no remote sync, database, backend or background notification delivery.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` or `npm start` | Launch Vite in development mode |
| `npm run lint` | Check the source with ESLint |
| `npm test` | Run Node tests for data rules, calculations and translations |
| `npm run build` | Create the production app in `dist/` |
| `npm run preview` | Serve the latest build locally |
| `npm run test:e2e` | Build, start an isolated preview on 127.0.0.1 port 4173, run Playwright and stop the preview |

Browser tests use installed Google Chrome by default. To use Microsoft Edge, set `$env:BROWSER_CHANNEL = 'msedge'` in PowerShell. Keep port 4173 free for browser tests. Playwright uses isolated browser storage. The layout suite covers widths of 320, 360, 390, 768, 1024 and 1440 pixels. The workflow suite covers form validation, CRUD, pregnancy transitions, read status, language persistence, profile edits, authentication and report downloads.

For static hosting, publish the contents of `dist/` and configure a fallback to `index.html` for client-side navigation and refreshes.

## Routes

| URL | Purpose |
| --- | --- |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Public account forms |
| `/`, `/dashboard` | Dashboard and quick actions |
| `/milk`, `/milk/:id` | Farm collections and session details |
| `/cows`, `/cows/:id` | Herd, cow profiles and history |
| `/pregnancy`, `/pregnancy/:id` | AI records, confirmations and pregnancy progress |
| `/pregnancy?reminders=all` | All upcoming and outstanding reminders |
| `/notifications` | Notification history and read status |
| `/reports` | Date-filtered reports and downloads |
| `/settings`, `/profile` | Preferences, local account and farm information |

## Data rules

- A farm can record one morning and one evening collection per local calendar date. Milk entries have no cow field. Amounts are rounded to two decimal places per record. Missing prices stay unavailable. Income sums only priced entries and flags missing prices. A zero price remains a recorded value.
- Tag numbers are unique after trimming and ignoring case. Deleting a cow requires confirmation and removes its related AI, pregnancy and alert history. Farm milk is unaffected.
- Each AI date starts a pending record. The suggested check date is 30 days later. Update the current record before opening another. Confirmation, completion and ending use confirmation dialogs. New entries preserve earlier cycles.
- Estimated conception defaults to the AI date. The initial delivery estimate adds 280 days. Both estimates are editable. Elapsed time uses calendar months and days from estimated conception. The upcoming delivery count covers today through 30 days ahead.
- While the app is open, the browser simulates check, confirmation, monthly milestone and seven-day delivery alerts. Read status and past events persist. Preferences control new alerts.
- Report dates are inclusive. Weekly periods start on Monday. Pregnancy reports use AI dates. Exports include all filtered rows across pages. Excel preserves numeric cells. PDF pages use canvas-rendered text for correct Devanagari shaping, so PDF text is not selectable.

## Frontend architecture

- `src/routes` holds protected routes and lazy-loaded feature pages. `src/context` provides the local identity, current farm and dialog-aware toast layer.
- `src/components` contains common controls, responsive navigation, cards, charts and forms. Forms use React Hook Form. Styling uses Tailwind CSS and feature stylesheets. Lucide icons, local Inter and Noto Sans Devanagari fonts and the [farm illustration](src/assets/illustration.md) ship with the app.
- `src/locales/{en,hi,mr}.json` supplies react-i18next strings. User-entered names and notes retain their original spelling.
- `src/mocks/seed.js` creates the initial sample. `src/utils` contains shared date, grouping, status, amount and progress calculations. `src/services` separates storage, account, cow, milk, AI, pregnancy, notification, report and export logic. Recharts powers the charts. The Excel and PDF libraries load on demand.
- `src/services/api.js` exports the Axios client. For future integration, copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL`. The current mock implementation sends no requests. The variable alone does not switch on an API. Replace the service and context persistence adapters with authenticated asynchronous requests, enforce validation and permissions on the server, and replace local reminder generation with scheduled backend events. Keep private credentials out of Vite environment variables.
