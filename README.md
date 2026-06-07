# QuizGem AI Frontend

This project is a browser-based quiz generator and player built around `script.js`. It uses the Google Gemini / Generative Language API to generate quizzes dynamically, then renders them in a rich SPA-style interface.

## What `script.js` does

- Implements a single-page application with pages for:
  - Dashboard
  - Quiz generation
  - Quiz history
  - Settings
  - Quiz player
- Handles theme switching (`light` / `dark`) and persists the preference in `localStorage`
- Validates and stores a Gemini API key locally for AI-driven quiz generation
- Sends prompt requests to the Gemini model and receives structured JSON quiz data
- Renders quiz questions for:
  - Multiple choice
  - True/False
  - Fill in the blank
- Enables answer selection, grading, educational explanation reveal, and timed quiz play
- Tracks quiz history, statistics, trophies, and activity feed in `localStorage`
- Supports exporting the generated quiz as:
  - Clipboard text
  - JSON download
  - Plain text download
  - Print-friendly view

## Key features

- AI-driven quiz creation from a user-provided topic
- Topic suggestion chips for guided prompt input
- Local history store for generated quizzes
- Custom app settings and default model/count preferences
- Interactive mobile-style sidebar navigation
- A luxury quiz player with per-question timer, progress tracking, and score card
- API key validation and local persistence

## Required HTML structure

`script.js` expects matching DOM elements in `index.html` with these IDs and classes:

- Navigation: `sidebar`, `sidebarBackdrop`, `menuToggleBtn`, `logoLink`, `.nav-link`, `.page`, `pageTitle`, `pageSubtitle`
- Settings: `settingsApiKeyInput`, `settingsKeyToggleBtn`, `settingsClearKeyBtn`, `settingsChangeKeyBtn`, `nuclearResetBtn`
- Generator: `quizGeneratorForm`, `quizTopic`, `suggestionChipsContainer`, `quizDifficulty`, `quizModel`, `quizCount`, `typeMultipleChoice`, `typeTrueFalse`, `typeFillBlank`, `generateSubmitBtn`
- Quiz output: `quizResultWrapper`, `quizPlaceholder`, `quizActiveContainer`, `renderedQuizTitle`, `renderedQuizTopic`, `renderedQuizDifficulty`, `questionsContainer`
- Player UI: `quizPlayerTitle`, `quizPlayerTopic`, `quizPlayerDifficulty`, `quizPlayerProgressText`, `quizPlayerProgressBar`, `quizPlayerQuestionsList`, `quizPlayerScoreCard`, `scoreCirclePath`, `scorePercentageText`, `scorePointsText`, `scorePerformanceTag`, `scorePlayerBackBtn`, `scorePlayerRetryBtn`, `quizPlayerBackBtn`, `quizPlayerTimerText`, `quizPlayerTimerWidget`
- Export buttons: `exportCopyBtn`, `exportJsonBtn`, `exportTxtBtn`, `exportPrintBtn`
- Dashboard stats: `statQuizzesGenerated`, `statTotalQuestions`, `statFavoriteTopic`, `statQuizzesCompleted`, `statAvgAccuracy`, `dashboardActivityList`, `dashboardGenerateCta`, `dashboardMotivationText`, `dashboardRankBadge`, `dashboardRankLabel`, `dashboardTrophyGrid`
- History: `historySearchInput`, `historyGridContainer`
- Auth overlay: `authGateway`, `gatewayAuthForm`, `gatewayApiKey`, `gatewayKeyToggleBtn`, `gatewaySaveBtn`, `gatewayEyeOpenIcon`, `gatewayEyeClosedIcon`, `loadingOverlay`, `loadingCopyText`, `toastContainer`

## Setup

1. Open `index.html` in a browser.
2. Use the settings page to enter and validate your Gemini API key.
3. Go to `Generate Quiz`, choose a topic and question types, then submit.
4. Play the generated quiz, view history, and export results.

## Notes

- This script is designed for a browser environment using the Fetch API and DOM manipulation.
- It stores user state in `localStorage`.
- The app requires a valid Google Gemini Generative Language API key for quiz generation.
- If the AI response is not valid JSON, generation fails with an error message.

## File

- `script.js` — main application logic for QuizGem AI
