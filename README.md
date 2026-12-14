<div align="center">
  <img src=".github/assets/banner.png" alt="Anveshi banner" width="100%" />
</div>

<h1 align="center">Anveshi</h1>

<p align="center"><b>NCERT learning for classes 1 to 8. One chapter at a time.</b></p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/AI-Gemini-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" />
</p>

<p align="center">
  <a href="#the-learning-flow">Learning flow</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#limits">Limits</a>
</p>

---

Watch a chapter video, take a quiz written for that chapter, and see your progress, in English, Hindi or Punjabi.

Anveshi turns the NCERT syllabus into one simple drill-down: **Class → Subject → Chapter → Video → Quiz → Result**. The quiz is generated from the chapter name by Gemini, and every attempt is saved with a score and a date.

Learning data is local. `constants.ts` holds every class, subject and chapter; accounts and scores live in browser storage. Only the quiz call needs the network.

## At a glance

| | |
|---|---|
| **Type** | Offline-first learning web app |
| **Curriculum** | Classes 1–8, three languages |
| **Storage** | `localStorage`, no server |
| **AI** | `gemini-2.5-flash` through `@google/genai` |

## The learning flow

| Step | Screen | What happens |
|---|---|---|
| 1 | Sign in / sign up | Local account in `localStorage`, session in `sessionStorage` |
| 2 | Home | Pick a class, breadcrumb trail |
| 3 | Subjects | Subjects for that class, each with an icon |
| 4 | Chapters | Numbered chapters with a play button |
| 5 | Chapter | Video, then **Start quiz** |
| 6 | Quiz | One question at a time, back and next, submit |
| 7 | Result | Score, percentage, retry, next chapter |
| 8 | Profile | Every attempt and the progress |

## How it works

```mermaid
flowchart LR
    A[Class 1-8] --> B[Subject]
    B --> C[Chapter]
    C --> D[Video]
    D --> E[generateQuiz]
    E --> F[QuizView]
    F --> G[Score]
    G --> H[(localStorage)]
```

- **Curriculum** — `CLASSES_DATA` in `constants.ts`: class, subject, icon and chapters, each name in three languages.
- **Quiz generation** — `api.ts` calls Gemini with the class, subject and chapter names and a JSON response schema. On any error it returns a fixed placeholder quiz, so the flow still finishes.
- **Progress** — `localStorage` key `ncert_scholar_users` keeps a map of username to password and quiz attempts.
- **Language** — `context/LanguageContext.tsx` provides the active language, `t()` for UI strings, and `getLocalizedString()` for content names.

## Quick start

```bash
npm install
```

Create `.env.local`:

```bash
GEMINI_API_KEY=your_key_here
```

```bash
npm run dev       # Vite dev server
npm run build     # production build
npm run preview   # serve the build
```

Get a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

## Project structure

```text
.
├── App.tsx                 # routes between auth, learning and profile
├── index.tsx               # React entry
├── components/
│   ├── Auth.tsx
│   ├── Header.tsx
│   ├── Learning.tsx        # the whole learn flow
│   └── Profile.tsx
├── context/LanguageContext.tsx
├── api.ts                  # Gemini quiz generation
├── constants.ts            # curriculum data
├── types.ts
├── index.html
└── vite.config.ts
```

## Limits

- Accounts and progress live in the browser. Clearing site data removes them. There is no server.
- Passwords are stored in plain text in `localStorage`. Do not reuse a real password.
- There is no service worker, so the page itself needs a network. Lesson data is local and does not.
- A chapter without a `videoUrl` shows "Video coming soon".
- Quiz quality depends on the model. A generated quiz is not checked against the syllabus, and the fallback quiz is filler.
- `@capacitor/core` is a dependency, but there is no native project in the repo. The web build is the supported path.

## License

Private project. All rights reserved.
