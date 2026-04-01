# Journey Data 2.0 Quest Flow and Review Guide

This project no longer stores quiz questions, answer choices, or answer keys in the frontend code.

The runtime source of truth is now:

- Google Sheets tab: `QuestContent`
- Google Apps Script action: `getQuestContent`

Use this document to review the quest flow and to check where the live questions and answers must be maintained.

If you want a ready-made sheet import for the migrated quests, use:

- `google-apps-script/QuestContent.template.csv`

## Source Of Truth

All assessment content for these stages must come from Google Sheets:

1. Quest 1: `quest-1`
2. Quest 2: `quest-2`
3. Quest 4: `quest-4`
4. Quest 5: `quest-5`
5. Quest 6: `quest-6`

Quest 3 remains a lesson-flow quest unless you add assessment rows for it to `QuestContent`.

## Runtime Flow

1. The learner opens a quest page.
2. The app requests quest content from Google Apps Script using `getQuestContent`.
3. The frontend groups rows by `quest_id` or `questId`, `section_name` or `sectionName`, and `order`.
4. The UI renders each question dynamically based on `question_type`.
5. If a question is math-enabled, the app shows a math-capable answer input and validates equivalent expressions.
6. Submission is checked against the sheet-provided `correct_answer` values or rules.
7. Required open-ended rows without auto-grade rules are stored as responses and treated as completion-based items.
8. Scores, quest completion, and response rows are synced back through Google Apps Script.

## Google Sheet Schema

The active sheet-backed schema is:

- `questId`
- `questSlug`
- `sectionName`
- `activityType`
- `questionId`
- `order`
- `questionType`
- `question`
- `promptText`
- `possibleAnswers`
- `correctAnswer`
- `explanation`
- `points`
- `required`
- `sourceNotes`
- `inputMode`
- `answerFormat`

The frontend parser also accepts snake_case keys from returned data, including:

- `quest_id`
- `quest_slug`
- `section_name`
- `activity_type`
- `question_id`
- `question_type`
- `prompt_text`
- `possible_answers`
- `correct_answer`
- `source_notes`
- `input_mode`
- `answer_format`

`activityType` can also carry optional progression tokens using `|` separators when you need
per-question control without changing the rest of the schema. Supported tokens include:

- `essay` or `completion_only` to treat the row as an answer-only essay with no points
- `graded` or `auto_graded` to force answer-key checking
- `gate` or `gated` to make the row control progression in `form` quests
- `optional`, `practice`, or `review` to keep the row from gating progression

## How To Review Current Answers

Check the `QuestContent` sheet directly.

For each row, verify:

1. `questId` matches the target quest.
2. `order` is correct.
3. `questionType` matches the intended UI input.
4. `possibleAnswers` is filled for `multiple_choice` and `true_false` rows.
5. `correctAnswer` is filled for auto-graded rows.
6. `points` is correct for scored items.
7. `required` is set correctly.
8. `inputMode = math` or `answerFormat = math_expression` is used for math-entry rows.
9. Use `activityType` tokens such as `essay|gate` or `graded|optional` when a row needs custom
   progression behavior.

## Quest Coverage Checklist

- Quest 1:
  - Add discussion or long-answer rows in `QuestContent`.
  - If you want auto-grading, place the grading rule in `correctAnswer`.
- Quest 2:
  - Add computed-response rows for mean, median, mode, and consistency.
  - Use math-enabled input flags where needed.
- Quest 3:
  - Optional. Add rows only if the lesson later gains sheet-backed assessment items.
- Quest 4:
  - Add computed-response rows for Euclid and Pascal calculations.
  - Add discussion or long-answer rows for fairness reasoning.
- Quest 5:
  - Add long-answer or reflection rows for explanation, custom dataset, and reflection.
  - Use grading rules only where auto-checking is truly intended.
- Quest 6:
  - Add all multiple-choice, true/false, and computed-response rows in the sheet.
  - Keep the pass threshold aligned with the app configuration.

## Important Note

If the `QuestContent` sheet is missing rows, the app does not fall back to hardcoded questions.
It will show a clean unavailable state instead, so the sheet must be populated before production use.
