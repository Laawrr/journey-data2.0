# Google Sheets Setup Guide

This project can use Google Sheets as its backend through Google Apps Script.

Use this guide if you want student accounts, quest progress, scores, summaries, and admin data to
save into a real spreadsheet.

## Files Used

- Backend script: [google-apps-script/Code.gs](./google-apps-script/Code.gs)
- Sheet notes: [google-apps-script/SCHEMA.md](./google-apps-script/SCHEMA.md)
- Frontend env example: [.env.example](./.env.example)

## 1. Create The Spreadsheet

1. Open Google Sheets.
2. Create a new blank spreadsheet.
3. Rename it to something clear, for example `Journey Data Backend`.

You do not need to manually create every sheet tab first. The Apps Script backend creates the
required tabs automatically when it runs.

## 2. Open Apps Script

1. In the spreadsheet, click `Extensions`.
2. Click `Apps Script`.
3. Delete the default sample code in the editor.

## 3. Paste The Backend Code

1. Open [google-apps-script/Code.gs](./google-apps-script/Code.gs) from this project.
2. Copy the full file contents.
3. Paste everything into the Apps Script editor.
4. Save the project.

Recommended project name: `Journey Data Web App`

## 4. Deploy As A Web App

1. Click `Deploy`.
2. Click `New deployment`.
3. Choose `Web app`.
4. Set:
   - `Execute as`: `Me`
   - `Who has access`: `Anyone`
5. Click `Deploy`.
6. Authorize the script if Google asks for permission.
7. Copy the generated web app URL.

The URL should look similar to:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

## 5. Add The URL To The Vue App

Create a local `.env` file in the project root, or copy `.env.example` and fill in the real URL.

Example:

```bash
VITE_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

This app also accepts:

```bash
VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

`VITE_API_URL` is the preferred variable.

## 6. Start The App

Run the frontend normally:

```bash
npm install
npm run dev
```

If the backend URL is correct, signup, login, quest saving, and admin data should start using the
Google Apps Script web app.

## 7. Test That It Works

### Health check

Open the deployed Apps Script URL directly in a browser.

You should receive a JSON response instead of a blank page or an error page.

### Student flow

1. Sign up a new student account in the app.
2. Log in with that account.
3. Start and complete at least one quest.

Check the spreadsheet after that. You should see rows being created or updated in tabs such as:

- `Users`
- `Progress`
- `Scores`
- `Responses`

### Teacher flow

To create a demo teacher account, open the Apps Script editor and run:

```javascript
createExampleTeacherAccount()
```

Default teacher account:

- Email: `teacher@numeria.edu`
- Password: `Teacher123!`
- Role: `teacher`

Then log into the admin pages and confirm:

- admin dashboard loads
- student list loads
- leaderboard loads
- certificates and reports load

## 8. If You Update The Script Later

If you change [google-apps-script/Code.gs](./google-apps-script/Code.gs), redeploy the web app so
the live backend uses the latest version.

Typical flow:

1. Save the Apps Script project.
2. Click `Deploy`.
3. Manage or create a new deployment.
4. Copy the active web app URL if it changes.
5. Update `.env` if needed.

## Notes

- Passwords are hashed in the frontend before they are sent.
- This setup is fine for school demos, thesis presentations, and classroom projects, but it is not a
  production-grade auth system.
- If the app falls back to local-only mode, check the env URL first.

## Quick Troubleshooting

### `Google Apps Script URL is not configured`

- Your `.env` file is missing
- `VITE_API_URL` is empty
- The dev server was not restarted after changing `.env`

### Invalid or failed response from Apps Script

- The deployment URL is wrong
- The script was not deployed as a `Web app`
- The deployment permissions are too strict
- The web app is still using an older deployment

### No data appears in the spreadsheet

- Make sure the request reaches the real deployment URL
- Open the Apps Script editor and check `Executions`
- Confirm the app is not running in local fallback mode only
