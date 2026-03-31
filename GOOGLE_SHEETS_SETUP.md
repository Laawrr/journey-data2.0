# Google Sheets Setup Guide

Use this guide when you want the Vue app to save real student accounts, progress, scores,
responses, certificates, and admin data into Google Sheets through Google Apps Script.

Related files:

- Backend script: [`google-apps-script/Code.gs`](./google-apps-script/Code.gs)
- QuestContent template: [`google-apps-script/QuestContent.template.csv`](./google-apps-script/QuestContent.template.csv)
- System flow: [`google-apps-script/FLOW.md`](./google-apps-script/FLOW.md)
- Sheet schema: [`google-apps-script/SCHEMA.md`](./google-apps-script/SCHEMA.md)
- Env example: [`.env.example`](./.env.example)

## 1. Create the spreadsheet

1. Open Google Sheets.
2. Create a blank spreadsheet.
3. Rename it to something clear, such as `Journey Data Backend`.

You do not need to create the tabs manually. The backend creates:

- `Users`
- `Progress`
- `Scores`
- `Responses`
- `ActivityLogs`
- `QuestContent`

## 2. Add the Apps Script code

1. In the spreadsheet, open `Extensions > Apps Script`.
2. Delete the starter code.
3. Copy the full contents of [`google-apps-script/Code.gs`](./google-apps-script/Code.gs).
4. Paste it into the Apps Script editor.
5. Save the project.

Recommended project name: `Journey Data Web App`

## 3. Deploy as a web app

1. Click `Deploy > New deployment`.
2. Choose `Web app`.
3. Set the app to execute as the account that owns/deploys the script.
4. Choose an access level that matches how learners will open the app:
   - use the option that allows any browser user if students are not expected to sign in with Google
   - use a restricted option only if every user has the required Google access
5. Deploy and authorize if prompted.
6. Copy the generated `/exec` URL.

Example format:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

## 4. Add the URL to the Vue app

Create `.env` in the project root:

```bash
VITE_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

This project also accepts:

```bash
VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

`VITE_API_URL` is the preferred variable.

Restart the dev server after changing `.env`.

## 5. Run the app

```bash
npm install
npm run dev
```

If the URL is correct, the app uses the Google Apps Script backend when online. If not, the app
cannot load or save production data.

## 6. Seed the teacher account

In the Apps Script editor, run:

```javascript
createExampleTeacherAccount()
```

Seeded credentials:

- Email: `teacher@numeria.edu`
- Username: `profnumeria`
- Password: `Teacher123!`
- Role: `teacher`

The raw password is only for login. The sheet stores its SHA-256 hash.

## 6.5 Populate `QuestContent`

Import [`google-apps-script/QuestContent.template.csv`](./google-apps-script/QuestContent.template.csv)
into the `QuestContent` tab if you want a ready-made starting dataset for the migrated quests.

Included in the template:

- `quest-1`
- `quest-2`
- `quest-4`
- `quest-5`
- `quest-6`

Excluded from the template:

- `quest-3`

The template is only deployment data. The runtime app still reads from the `QuestContent` sheet,
not from the CSV file.

## 7. Verify the backend

### Health check

Open the deployed web app URL directly in the browser.

You should receive JSON from `doGet()`.

### Student check

1. Sign up a new student.
2. Log in as that student.
3. Start a quest and complete at least one quest.

Confirm the spreadsheet updates these tabs:

- `Users`
- `Progress`
- `Scores`
- `Responses`
- `ActivityLogs`
- `QuestContent`

For the quiz and assessment system, also confirm that `QuestContent` is populated with the
question rows the frontend should render. The app no longer falls back to hardcoded quiz content.

### Teacher/admin check

1. Log in with `teacher@numeria.edu`.
2. Open the admin dashboard.
3. Confirm these pages load correctly:
   - dashboard summary
   - student list
   - leaderboard
   - reports
   - certificates

## 8. When you update the backend later

If you change [`google-apps-script/Code.gs`](./google-apps-script/Code.gs):

1. Save the Apps Script project.
2. Deploy a new web app version or update the active deployment.
3. Confirm the frontend still points to the active `/exec` URL.

## Troubleshooting

### `Google Apps Script URL is not configured`

- `.env` is missing
- `VITE_API_URL` is empty
- the dev server was not restarted after editing `.env`

### Invalid response from Apps Script

- the deployment URL is wrong
- the script was not deployed as a web app
- the deployment is using an older version of `Code.gs`
- the access level is too restricted for the users opening the app

### No data appears in Sheets

- the web app URL is wrong
- the Apps Script execution failed
- the deployment version was not updated after editing the script
- the frontend is using an outdated environment variable during build
