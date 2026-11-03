# QuizGem AI

QuizGem AI is a static, browser-based quiz generator and player. Enter a topic, choose a difficulty, model, question count, and question types, and the app asks Google Gemini to generate a structured quiz. You can then play it in an interactive SPA with a per-question timer, explanations, scoring, quiz history, achievements, and export options.

**Live demo:** [https://atikhasananik.github.io/QuizeGemai/](https://atikhasananik.github.io/QuizeGemai/)

The demo needs your own Google Gemini API key. The key stays in your browser's local storage and is sent directly to Google's Generative Language API.

## Features

- AI-generated quizzes from any topic
- Difficulty levels: Easy, Medium, Hard, Expert
- Multiple-choice, true/false, and fill-in-the-blank questions
- Configurable question count from 5 to 50
- 60-second timer per question with progress tracking
- Answer grading, correct-answer reveal, and educational explanations
- Score card with percentage, points, and performance message
- Quiz history with search, reload, and delete actions
- Dashboard stats, activity feed, rank, and achievement trophies
- Light/dark theme with saved preference
- Export quizzes by clipboard, JSON, text, or print-friendly view
- Responsive mobile-style sidebar navigation
- No backend, build step, or database required

## How it works

1. The app validates your Gemini API key with a small request to `gemini-3.5-flash-lite`.
2. Quiz generation calls the selected Gemini model with a prompt and a strict JSON response schema.
3. The generated quiz is parsed, stamped with an ID/timestamp/model, and saved to local history.
4. The quiz player handles one question at a time, the timer, grading, and explanations.
5. Completing the final question saves the score and refreshes dashboard statistics and trophies.

Supported model IDs:

| Model ID | Purpose |
| --- | --- |
| `gemini-3.8-flash` | Default quiz generation model |
| `gemini-3.6-flash` | Alternative generation model |
| `gemini-3.5-flash-lite` | Fast/cheap generation and API-key validation |
| `gemini-3.1-flash-lite` | Lightweight generation option |

Model IDs are defined in `script.js` and must also match both model dropdowns in `index.html`. Gemini model availability can change, so retired IDs need to be replaced in all three places.

## Getting started

### Prerequisites

- A modern browser with JavaScript enabled
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Run locally

This project has no package manager or build step. Serve the repository root:

```bash
git clone https://github.com/atikhasananik/QuizeGemai.git
cd QuizeGemai
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

### Connect your API key

1. Open the app.
2. Enter your Gemini API key in the welcome overlay and select **Validate & Connect**.
3. If you need to change or remove the key later, use the **Settings** page.

The key is stored in `localStorage` as plain text. Do not use this setup with a sensitive or unrestricted production key.

## Project structure

```text
.
├── index.html                 # All app views, forms, overlays, and player markup
├── style.css                  # Design tokens, themes, responsive and print styles
├── script.js                  # State, routing, Gemini requests, player, stats, storage
├── asset/favicon_io/          # Favicons
├── .github/workflows/static.yml  # GitHub Pages deployment
├── AGENTS.md                  # Repository-specific notes for coding agents
└── README.md
```

The app is a single-page application. Navigation links use `data-target` attributes and activate matching `page-<name>` sections. `cacheDOM()` in `script.js` caches elements by exact ID, so renaming an ID in `index.html` requires updating that function too.

## Local data

Everything is stored in the browser:

| Key | Contents |
| --- | --- |
| `quizgem_theme` | `light` or `dark` |
| `quizgem_api_key` | Saved Gemini API key |
| `quizgem_history` | Generated quizzes, including completion and score data |
| `quizgem_settings` | Default model and question count |

History and settings are specific to the current browser. The **Clear All Local Data** button in Settings calls `localStorage.clear()`, which also removes the saved API key.

## Deployment

The GitHub Actions workflow in `.github/workflows/static.yml` deploys the repository root to GitHub Pages whenever `main` is updated. There is no build command; the source files are published as-is. The workflow uploads the entire repository, so avoid committing secrets.

## Limitations

- There is no backend or user account system. Quiz history does not sync across devices.
- The Gemini API key is exposed to browser-side code by design. Use a restricted key and avoid public/shared devices.
- AI output depends on the selected model. If Gemini does not return valid JSON, generation fails with an error message.
- Model names and availability may change over time.
- There is no automated test suite; verify changes manually in the browser.
