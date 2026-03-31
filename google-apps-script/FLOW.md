# Google Apps Script Flow And Build Tutorial

This document explains how [`Code.gs`](./Code.gs) works inside the full system, not just inside
Google Sheets by itself. It is based on the current Vue frontend in `src/` and the current Apps
Script backend in this folder.

## 1. System Overview

```text
Vue views / Pinia stores
  -> src/services/api/client.js
  -> POST { action, ...payload } to the Apps Script Web App URL
  -> doPost(e) in google-apps-script/Code.gs
  -> ensureSheets()
  -> switch(action)
  -> read/write Google Sheets tabs
  -> jsonResponse(...)
  -> frontend stores update in-memory UI state
```

The backend uses five tabs:

- `Users`
- `Progress`
- `Scores`
- `Responses`
- `ActivityLogs`

The frontend depends on the Apps Script backend as the only persistence path. If the browser is
offline or `VITE_API_URL` is not configured, the app cannot save or load production data.

## 2. Student Flow

### Signup flow

```text
SignupView
  -> auth store hashes password with SHA-256
  -> action: signupUser
  -> Code.gs creates:
       Users row
       Progress default row
       Scores default row
       ActivityLogs row
  -> frontend receives user + default progress/score state
```

Important details:

- `username`, `email`, `birthday`, `section`, and hashed `password` are required.
- Duplicate email and duplicate username are blocked in the backend.
- New students always get role `student`.

### Login and load flow

```text
LoginView
  -> auth store hashes password
  -> action: loginUser
  -> backend validates user
  -> getOrCreateUserState()
  -> buildAppState(...)
  -> buildFinalSummary(...)
  -> frontend stores the returned user and progress
```

Important details:

- Students receive `progress`, `scores`, `responses`, `appState`, and `finalSummary`.
- Teachers/admins receive the user record only, because they do not have quest progress.
- Banned students are blocked during login.

### Quest save and sync flow

The frontend now sends one batched save request when it flushes pending learner state:

```text
progressStore.syncProgress()
  -> action: syncUserJourney
  -> writes Progress row
  -> writes Scores row
  -> logs completed quests
  -> replaces saved answer rows for completed quests
```

What the batched action writes:

- `Progress`: quest statuses, `overallStatus`, `currentQuest`, `lastUpdated`
- `Scores`: quest scores, `totalScore`, `passed`, `lastUpdated`
- `Responses`: latest answer rows for completed quests only
- `ActivityLogs`: progress, score, completion, and answer-save entries

The frontend updates local UI state immediately, then saves to Google Sheets in the background.
Pending writes are coalesced so rapid checkpoints or transitions do not start overlapping save chains.

### Final journey flow

```text
EndQuestView
  -> progressStore.markJourneyPassed()
  -> end-quest marked complete
  -> overallStatus becomes PASSED
  -> syncProgress() sends syncUserJourney
  -> backend can return finalSummary with the save response
  -> SummaryView uses cached final summary immediately
```

## 3. Admin Flow

Teacher/admin pages use the same web app URL. They send `requestingUserId` and
`requestingEmail`, then `Code.gs` checks the `Users` sheet with `requireAdminUser(...)`.

```text
Teacher/Admin login
  -> admin pages call read/write actions
  -> requireAdminUser(...)
  -> backend returns student/admin datasets from Sheets
```

Admin read actions:

- `getAdminSummary`
- `getAllStudents`
- `getStudentDetails`
- `getLeaderboard`
- `getSectionSummary`
- `getStudentResponses`
- `generateStudentReportData`
- `getAdminActivityLogs`
- `getStudentSubmissionRecords`
- `getPassedStudents`

Admin write actions:

- `createStudent`
- `updateStudent`
- `setStudentAccountStatus`
- `deleteStudent`

## 4. Sheet Responsibility Map

### `Users`

Stores identity and access control:

- `userId`
- `fullName`
- `username`
- `email`
- `birthday`
- `password`
- `section`
- `role`
- `accountStatus`
- `createdAt`
- `updatedAt`

### `Progress`

Stores quest status and the learner's current position:

- `quest1Status` to `quest6Status`
- `endQuestStatus`
- `overallStatus`
- `currentQuest`
- `lastUpdated`

### `Scores`

Stores graded quest scores and overall result:

- `quest1Score`
- `quest2Score`
- `quest4Score`
- `quest5Score`
- `quest6Score`
- `totalScore`
- `passed`
- `lastUpdated`

### `Responses`

Stores saved answers. `question` is saved as:

```text
questionKey::questionLabel
```

That lets the backend rebuild answer objects later when the frontend logs in again.

### `ActivityLogs`

Stores signup, login, progress, score, completion, and student-management activity.

## 5. How To Build It From Scratch

### Step 1. Create the spreadsheet

1. Open Google Sheets.
2. Create a blank spreadsheet.
3. Give it a clear name such as `Journey Data Backend`.

You do not need to manually create the five tabs. `Code.gs` creates and migrates them
automatically.

### Step 2. Add the Apps Script backend

1. In the spreadsheet, open `Extensions > Apps Script`.
2. Delete the starter script.
3. Paste the full contents of [`Code.gs`](./Code.gs).
4. Save the project.

### Step 3. Deploy it as a web app

1. In Apps Script, click `Deploy > New deployment`.
2. Choose `Web app`.
3. Set execution to run as the account that owns/deploys the script.
4. Choose an access level that matches your classroom:
   - use the option that allows any browser user if students are not required to sign in with Google
   - use a more restricted option only if every user will have the required Google access
5. Deploy and copy the `/exec` URL.

### Step 4. Connect the Vue app

Create `.env` in the project root:

```bash
VITE_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

This project also accepts:

```bash
VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

### Step 5. Run the frontend

```bash
npm install
npm run dev
```

### Step 6. Seed the teacher account

In the Apps Script editor, run:

```javascript
createExampleTeacherAccount()
```

Seeded credentials:

- Email: `teacher@numeria.edu`
- Username: `profnumeria`
- Password: `Teacher123!`
- Role: `teacher`

The password stored in Sheets is the SHA-256 hash of `Teacher123!`, not the raw password.

## 6. How To Verify The System

### Backend health check

Open the deployed web app URL in the browser. You should receive JSON from `doGet()`.

### Student check

1. Sign up a student.
2. Log in with that student.
3. Start a quest, save progress, and complete at least one quest.
4. Confirm these tabs update:
   - `Users`
   - `Progress`
   - `Scores`
   - `Responses`
   - `ActivityLogs`

### Teacher/admin check

1. Log in with `teacher@numeria.edu`.
2. Open the admin dashboard.
3. Check that these pages load:
   - dashboard summary
   - student list
   - leaderboard
   - reports

## 7. Maintenance Notes

- If you edit [`Code.gs`](./Code.gs), save the project and redeploy the web app version you want to
  use live.
- `ensureSheet(...)` migrates headers in place, so adding new columns does not require rebuilding the
  spreadsheet manually.
- `ensureUserProfiles()` backfills `username`, `birthday`, `accountStatus`, and `updatedAt` for older
  user rows.
