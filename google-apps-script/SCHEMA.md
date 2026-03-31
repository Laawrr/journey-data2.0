# Google Sheets Schema

The Apps Script backend creates these tabs automatically and rewrites headers when the schema
changes. You do not need to create the tabs manually before deploying the script.

## `Users`

Columns:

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

Notes:

- `password` stores the frontend SHA-256 hash, not the raw password.
- `role` is `student`, `teacher`, or `admin`.
- `accountStatus` is `ACTIVE` or `BANNED`.
- `ensureUserProfiles()` backfills missing `username`, `birthday`, `accountStatus`, and `updatedAt`
  values for older user rows.

## `Progress`

Columns:

- `userId`
- `quest1Status`
- `quest2Status`
- `quest3Status`
- `quest4Status`
- `quest5Status`
- `quest6Status`
- `endQuestStatus`
- `overallStatus`
- `currentQuest`
- `lastUpdated`

Recommended status values:

- `Locked`
- `Unlocked`
- `In Progress`
- `Completed`

Recommended `overallStatus` values:

- `NOT_STARTED`
- `IN_PROGRESS`
- `PASSED`

## `Scores`

Columns:

- `userId`
- `quest1Score`
- `quest2Score`
- `quest4Score`
- `quest5Score`
- `quest6Score`
- `totalScore`
- `passed`
- `lastUpdated`

Notes:

- graded quests are Quest 1, 2, 4, 5, and 6
- `quest6Score` stores the learner's actual assessment percentage
- `totalScore` stores the average of the graded quest scores
- `passed` is stored as `YES` or `NO`

## `Responses`

Columns:

- `userId`
- `questName`
- `question`
- `answer`
- `submittedAt`

Notes:

- `question` is stored as `questionKey::questionLabel`
- `submitQuestAnswers` replaces older rows for the same `userId + questName`
- the backend rebuilds quest answer objects from these rows during login/progress fetches

## `ActivityLogs`

Columns:

- `logId`
- `userId`
- `fullName`
- `action`
- `target`
- `details`
- `createdAt`

Typical events:

- signup
- login
- progress save
- score save
- quest completion
- certificate preparation
- teacher/admin student management

## Teacher/Admin Notes

- normal signup always creates `student` accounts
- teacher/admin accounts should be added manually or created with
  `createExampleTeacherAccount()`
- seeded teacher credentials:
  - Email: `teacher@numeria.edu`
  - Username: `profnumeria`
  - Password: `Teacher123!`
  - Role: `teacher`
