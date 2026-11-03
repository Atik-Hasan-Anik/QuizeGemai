# AGENTS.md

## Project

QuizGem AI is a static, no-build browser SPA: `index.html` contains all views, `script.js` owns all behavior, and `style.css` owns styling. There is no package manager, bundler, test suite, linter, or typechecker.

## Run and verify

- Serve from the repo root with `python3 -m http.server 8000`, then open `http://localhost:8000`. There is no build step.
- Since there are no automated checks, verify changes manually in the browser. Test generation/API flows with a valid Gemini API key entered through the auth overlay; keys are not stored in the repo.
- Pushing to `main` deploys the entire repository to GitHub Pages via `.github/workflows/static.yml`. Do not commit secrets, because the workflow uploads everything.

## Architecture

- SPA routing is driven by `.nav-link[data-target]` and matching `#page-<target>` sections. `navigateToPage()` toggles `.active`, updates the header, and cancels any running quiz timer.
- `cacheDOM()` caches elements by exact ID and runs once on `DOMContentLoaded`; it does not null-check. Every ID added, renamed, or removed in `index.html` must be kept in sync there or startup will fail. `cacheDOM()` is the source of truth for required element IDs.
- Runtime and persisted state live in `state` plus these `localStorage` keys: `quizgem_theme`, `quizgem_api_key`, `quizgem_history`, and `quizgem_settings`. Full quiz objects, including completion and score fields, are persisted in `quizgem_history`.
- Quiz generation calls Gemini directly from the browser at `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`. The prompt, `responseSchema`, and JSON parser expect strict JSON. Keep question type values exactly `multiple_choice`, `true_false`, and `fill_in_the_blank`, and update the prompt/schema and renderer together.
- The active quiz player is `renderLuxuryQuizPlayer()`, rendered into `#page-quiz`. `renderActiveQuiz()` targets the generator page and is never called; do not apply player fixes there.
- Each player question has a 60-second timer; answering or timing out stops it. A quiz is marked complete only after finishing the last question, writing `completed`, `score`, `scorePercentage`, and `hasSpeedAnswer`; dashboard stats, history, and trophies depend on these fields.
- `validateApiKey()` always checks `gemini-3.5-flash-lite`, while generation uses the selected `quizModel`. The supported lineup (`gemini-3.8-flash` default, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`) is defined by `SUPPORTED_MODELS`; keep it in sync with both model selects in `index.html`, and normalize stale saved model ids in `loadLocalStorage()`.
- Theme changes write `data-theme` on `<html>` and rely on the CSS variables in `:root` / `[data-theme="dark"]`.
- Custom select chevrons require a `.select-wrapper` around each `<select class="form-control">`; `setupSelectIndicators()` toggles `.is-open` so the arrow rotates only while the native dropdown is open.
