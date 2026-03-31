# Google Sheets Schema Notes

The Apps Script backend creates these sheets automatically if they do not exist. The latest
version also migrates older headers in place, so adding the `role` column or `ActivityLogs` sheet
does not require manually rebuilding the spreadsheet.

## Users

Columns:

- `userId`
- `fullName`
- `email`
- `password`
- `section`
- `role`
- `createdAt`

Notes:

- `password` stores the SHA-256 hash sent by the frontend, not the raw password.
- `role` should be `student`, `teacher`, or `admin`.
- Existing users from older versions are automatically treated as `student` during header migration.

## Progress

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

## Scores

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

- The current frontend treats Quest 1, 2, 4, 5, and 6 as graded quests.
- Most graded quests still save `100` when passed and `0` when not passed, while Quest 6 stores the learner's actual assessment percentage.
- `totalScore` is the average of the graded quest scores.
- `passed` becomes `YES` only after `END QUEST` marks the overall result as `PASSED`.

## Responses

Columns:

- `userId`
- `questName`
- `question`
- `answer`
- `submittedAt`

Notes:

- The backend stores `question` as `questionKey::questionLabel` so responses can be rebuilt later.
- Existing responses for the same `userId + questName` are replaced on each new submission.

## ActivityLogs

Columns:

- `logId`
- `userId`
- `fullName`
- `action`
- `target`
- `details`
- `createdAt`

Suggested uses:

- login activity
- quest completion activity
- score save activity
- certificate preparation activity
- manual teacher/admin monitoring extensions later

## Teacher/Admin Notes

- Students should continue using the normal signup flow. The frontend forces normal signup accounts
  to `student`.
- Teacher/admin accounts should be created manually in the `Users` sheet or by running the helper
  function `createExampleTeacherAccount()` from Apps Script.
- The included example teacher account uses:
  - Email: `teacher@numeria.edu`
  - Password: `Teacher123!`
  - Role: `teacher`
