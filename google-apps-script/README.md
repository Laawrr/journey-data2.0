# Google Apps Script Backend

This folder contains the Google Sheets backend used by the Vue app.

For the full system flow and the build tutorial, start with:

- [`FLOW.md`](./FLOW.md)
- [`SCHEMA.md`](./SCHEMA.md)
- [`../GOOGLE_SHEETS_SETUP.md`](../GOOGLE_SHEETS_SETUP.md)

## Main Files

- [`Code.gs`](./Code.gs): deployed web app backend
- [`FLOW.md`](./FLOW.md): frontend-to-backend flow and step-by-step build guide
- [`SCHEMA.md`](./SCHEMA.md): exact tab/column structure

## Supported Actions

Student actions:

- `signupUser`
- `loginUser`
- `getUserProgress`
- `saveQuestProgress`
- `saveQuestScore`
- `submitQuestAnswers`
- `markQuestComplete`
- `getFinalSummary`

Admin read actions:

- `getAdminSummary`
- `getAllStudents`
- `getStudentDetails`
- `getLeaderboard`
- `getSectionSummary`
- `getStudentResponses`
- `generateStudentReportData`
- `getPassedStudents`
- `getCertificateData`

Admin write actions:

- `createStudent`
- `updateStudent`
- `setStudentAccountStatus`
- `deleteStudent`

## What The Script Does

- creates the required Google Sheets tabs automatically
- migrates older headers in place when the schema changes
- stores student accounts in `Users`
- stores quest status in `Progress`
- stores graded scores in `Scores`
- stores per-quest answers in `Responses`
- stores classroom activity history in `ActivityLogs`
- rebuilds frontend app state during login and progress fetches
- protects admin endpoints so only `teacher` and `admin` roles can use them

## Demo Teacher Account

Run `createExampleTeacherAccount()` once in Apps Script if you want a ready-made teacher login.

- Email: `teacher@numeria.edu`
- Username: `profnumeria`
- Password: `Teacher123!`
- Role: `teacher`

The spreadsheet stores the SHA-256 password hash, not the raw password.

## Frontend Environment Variable

```bash
VITE_API_URL=https://script.google.com/macros/s/your-deployment-id/exec
```

Also supported:

```bash
VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/your-deployment-id/exec
```
