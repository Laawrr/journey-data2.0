# The Journey of the Center of Data

Responsive quest-based educational web app built with Vue 3, Vite, Vue Router, Pinia, and Google
Sheets through a Google Apps Script web app backend.

## Stack

- Vue 3
- Vite
- Vue Router
- Pinia
- Google Sheets
- Google Apps Script Web App

## Features

- Login and signup
- Quest dashboard with locked progression
- Quest story, data, task, end-quest, and final summary flow
- Final overall result marked as `PASSED`
- Google Sheets sync for users, progress, scores, responses, and activity logs
- Teacher/admin dashboards, student management, reports, leaderboard, and certificates
- Google Sheets-only persistence for accounts, progress, quiz results, and completion state
- Save retry messaging when connection returns
- Printable and downloadable final summary report

## Project Structure

```text
src/
  assets/
  components/
  router/
  services/
    api/
  stores/
  views/
public/
  icons/
google-apps-script/
```

## Frontend Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file:

   ```bash
   VITE_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Build the app:

   ```bash
   npm run build
   ```

## Frontend API Layer

The Vue app uses a beginner-friendly service layer:

- `src/services/api/client.js`
- `src/services/api/authApi.js`
- `src/services/api/progressApi.js`
- `src/services/api/summaryApi.js`

These files handle:

- API base URL configuration
- request helpers
- auth requests
- progress and score sync
- final summary requests

## Google Sheets Schema

See:

- `google-apps-script/SCHEMA.md`

Sheets used:

- `Users`
- `Progress`
- `Scores`
- `Responses`
- `ActivityLogs`

## Apps Script Deployment

See:

- `google-apps-script/README.md`
- `google-apps-script/FLOW.md`
- `google-apps-script/Code.gs`

Quick version:

1. Create a Google Sheet.
2. Open `Extensions > Apps Script`.
3. Paste `google-apps-script/Code.gs`.
4. Deploy it as a Web App.
5. Copy the deployment URL into `VITE_API_URL`.

## Persistence Behavior

The app uses Google Sheets through the Apps Script web app as its only persistence layer.

Stored remotely:

- user accounts
- quest progress
- quest answers
- scores and final result
- activity logs

If the browser goes offline, the current in-memory screen state remains visible, but new saves wait
until the Google Sheets connection is available again.

## Final Summary Export

On the final summary page the learner can:

- print the summary page
- download a JSON progress report

## Recommended Deployment Flow

### Backend

1. Deploy the Google Apps Script Web App.
2. Make sure the deployment is accessible to the intended users.
3. Confirm sheet rows are created after signup and quest completion.

### Frontend

1. Build with `npm run build`.
2. Deploy the `dist/` folder to a static host.
3. Examples:
   - Netlify
   - Vercel
   - GitHub Pages
   - Firebase Hosting
4. Set `VITE_API_URL` in the host environment settings before building if needed.

## Notes

- Only Quest 1 starts unlocked.
- Each quest unlocks only after the previous one is completed.
- `END QUEST` unlocks only after Quest 6 is completed.
- The learner becomes `PASSED` only after `END QUEST` is completed.
- Progress, scores, and final result are loaded from and synced back to Google Sheets.
