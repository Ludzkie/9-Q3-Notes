# Quarter 3 Notes — Class Reviewer Hub

For school purposes only. This is a no-login study site for browsing Quarter 3
review notes, practicing quizzes, and asking subject-specific questions.

## Subjects

| Subject | Reviewer |
| --- | --- |
| Aralin Panlipunan | [ap.html](./ap.html) |
| Values | [values.html](./values.html) |
| Computer | [computer.html](./computer.html) |
| TLE Accounting | [tle.html](./tle.html) |
| Math | [math.html](./math.html) |
| Science | [science.html](./science.html) |
| Research | [research.html](./research.html) |
| English | [english.html](./english.html) |
| Filipino | [filipino.html](./filipino.html) |
| MAPEH | [mapeh.html](./mapeh.html) |
| Language (Japanese/Nihongo) | [language.html](./language.html) |

Filipino is listed in the app, but its reviewer notes have not been added yet.

## Quizzes

Use the **Choose a Quiz** link at the bottom of [index.html](./index.html), select
a subject in [quiz.html](./quiz.html), and start its practice activity. Quiz
navigation is centralized there.

- Aralin Panlipunan, Values, TLE Accounting, Math, Science, Research, and English
  generate questions using the AI endpoint.
- Computer and MAPEH use built-in question banks.
- Japanese/Nihongo includes an interactive character-reading practice activity.
- Filipino quizzes are unavailable until reviewer notes are added.

Quizzes show correct answers and scores; there are no XP or streak systems.

## Run a local preview

The reviewer pages are static HTML, CSS, and JavaScript. No package install or
build step is needed for a basic preview. From the project directory, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Stop the server with `Ctrl+C`.

The static preview does not run the backend endpoints in `api/`. Chat, AI quiz
generation, and report delivery require a deployment host that supports
Node-style serverless functions for that directory.

## API configuration

Set these as server-side environment variables in the deployment environment:

| Variable | Used for |
| --- | --- |
| `GEMINI_API_KEY` | Subject chat and AI-generated quizzes through `api/chat.js` |
| `DISCORD_WEBHOOK_URL` | Sending user reports through `api/report.js` |

For local serverless development, put the values in an untracked `.env.local`
file. Do not put keys or webhook URLs in client-side code or commit them.
Without the relevant variable, that API feature will return a configuration
error; static reviewer pages remain available.

## Project files

- `index.html` — subject menu and quiz entry point
- `quiz.html` — subject quiz selector
- `*.html` — subject reviewer and practice pages
- `styles.css`, `chat.css`, `quiz-system.css` — shared styles
- `theme.js` — theme selection and persistence
- `chat.js`, `chat-config.js` — subject chat interface and configuration
- `quiz-system.js` — shared quiz presentation and scoring
- `language-practice.js` — Nihongo trainer, loaded when opened
- `api/` — serverless handlers for chat and report submissions



