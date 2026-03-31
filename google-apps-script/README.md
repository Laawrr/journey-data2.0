# Google Apps Script Backend

This folder contains a beginner-friendly Google Apps Script backend for the Vue app.

For a full step-by-step spreadsheet and deployment walkthrough, see
[`../GOOGLE_SHEETS_SETUP.md`](../GOOGLE_SHEETS_SETUP.md).

## Files

- `Code.gs`: full Web App API
- `SCHEMA.md`: suggested Google Sheets schema notes

## Supported Actions

- `signupUser`
- `loginUser`
- `getUserProgress`
- `saveQuestProgress`
- `saveQuestScore`
- `submitQuestAnswers`
- `markQuestComplete`
- `getFinalSummary`
- `getAdminSummary`
- `getAllStudents`
- `getStudentDetails`
- `getLeaderboard`
- `getSectionSummary`
- `getStudentResponses`
- `generateStudentReportData`
- `getPassedStudents`
- `getCertificateData`

## What The Script Does

- Creates the required sheets automatically
- Migrates older sheet headers in place when new columns are added
- Prevents duplicate email signup
- Saves user records
- Saves quest progression status
- Saves graded quest scores
- Saves submitted quest answers
- Marks `END QUEST` and final `PASSED` status
- Supports role-based teacher/admin reads for dashboards, reports, and certificates
- Tracks optional classroom activity logs
- Returns JSON responses for the Vue frontend

## Deployment Steps

1. Create a new Google Sheet.
2. Open `Extensions > Apps Script`.
3. Delete the default script content.
4. Paste the contents of `Code.gs`.
5. Save the Apps Script project.
6. Click `Deploy > New deployment`.
7. Choose `Web app`.
8. Set:
   - Execute as: `Me`
   - Who has access: `Anyone`
9. Deploy the web app.
10. Copy the generated web app URL.

## Frontend Environment Variable

Add the web app URL to the Vue project:

```bash
VITE_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
```

The app also still accepts:

```bash
VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/your-deployment-id/exec
```

## Testing Tips

1. Open the web app URL directly in a browser.
2. You should receive a JSON health response.
3. In the Vue app, sign up a test student user.
4. Confirm rows are created in:
   - `Users`
   - `Progress`
   - `Scores`
5. Complete quests and confirm updates appear in:
   - `Progress`
   - `Scores`
   - `Responses`
6. Create a teacher account either:
   - manually in the `Users` sheet with `role = teacher`, or
   - by running `createExampleTeacherAccount()` once inside Apps Script
7. Log in with the teacher account and confirm the admin pages can load:
   - summary data
   - student lists
   - leaderboard data
   - certificate previews

## Example Teacher Account

The latest `Code.gs` includes a helper function named `createExampleTeacherAccount()`. Run it once
from the Apps Script editor if you want a ready-made teacher login for demo or thesis
presentations.

Example credentials:

- Email: `teacher@numeria.edu`
- Password: `Teacher123!`
- Role: `teacher`

The password stored in Sheets is still the frontend SHA-256 hash, not the raw password.

## Admin Data Endpoints

The admin panel uses these read endpoints against the same spreadsheet:

- `getAdminSummary`: dashboard totals, quest completion overview, recent activity, and section summary
- `getAllStudents`: searchable/filterable student table data
- `getStudentDetails`: full detail view for one learner
- `getLeaderboard`: ranked student list by score/completion
- `getSectionSummary`: section aggregates for dashboards and filters
- `getStudentResponses`: normalized response rows for a learner
- `generateStudentReportData`: printable/report-ready detail payload
- `getPassedStudents`: passed learner list for certificate pages
- `getCertificateData`: certificate-ready payload for one learner

All admin actions validate the requesting account against the `Users` sheet and only allow
`teacher` or `admin` roles.

## Important Note

Passwords are hashed on the frontend before they are sent to Google Apps Script. This is safer than sending plain text passwords, but it is still not a production-grade authentication system.
