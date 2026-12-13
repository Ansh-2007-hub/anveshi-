<div align="center">

# Anveshi

**Offline-first learning for classes 1 to 8, built on the NCERT curriculum.**

Watch a chapter video, take a quiz written for that chapter, and see your progress — in English, Hindi or Punjabi.

</div>

---

## What it does

Anveshi turns the NCERT syllabus into a simple drill-down: **Class → Subject → Chapter → Video → Quiz → Result**. A student picks a class, a subject and a chapter, watches the lesson, then starts a quiz. The quiz is generated from the chapter name by an AI model, so it can exist even where no question bank was written. Every attempt is saved with its score and date.

The app was built for low-connectivity classrooms: the shell is offline-first, the lesson data is a local constant, and only the quiz generation needs a network call.

## Screens

| Screen | File | Purpose |
|---|---|---|
| Sign in / sign up | `components/Auth.tsx` | Local accounts with a session in `sessionStorage` |
| Home | `components/Learning.tsx` | Class picker, breadcrumb trail |
| Subject picker | `components/Learning.tsx` | Subjects for the chosen class, each with an icon |
| Chapter list | `components/Learning.tsx` | Numbered chapters with a play button |
| Chapter view | `components/Learning.tsx` | Video (YouTube or local), then Start quiz |
| Quiz | `components/Learning.tsx` | One question at a time, back and next, submit |
| Result | `components/Learning.tsx` | Score, percentage, retry, next chapter |
| Profile | `components/Profile.tsx` | Attempts and progress |

## How it fits together

```mermaid
flowchart LR
    A[Class 1-8] --> B[Subject]
    B --> C[Chapter]
    C --> D[Video]
    D --> E[generateQuiz&#40;&#41;]
    E --> F[QuizView]
    F --> G[Score]
    G --> H[localStorage: ncert_scholar_users]
```

- **Curriculum** — `constants.ts` holds `CLASSES_DATA`: class, subject, icon and chapters, with each name in three languages.
- **Quiz generation** — `api.ts` calls Gemini through `@google/genai` with the class, subject and chapter names and expects a JSON list of questions.
- **Progress** — `localStorage` under the key `ncert_scholar_users` keeps a map of username to password and quiz attempts.
- **Language** — `context/LanguageContext.tsx` provides the active language, `t()` for UI strings and `getLocalizedString()` for content names.

## Run locally

```bash
npm install
```

Create `.env.local` in the project root:

```bash
GEMINI_API_KEY=your_key_here
```

Then:

```bash
npm run dev       # Vite dev server
npm run build     # production build
npm run preview   # serve the build
```

Get a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

## Project layout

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

## Notes and limits

- Accounts and progress live in the browser only. Clearing site data removes them. There is no server.
- Each chapter needs a `videoUrl`. A placeholder marks a chapter with no video yet, and the page shows "Video coming soon".
- Quiz quality depends on the model. A generated quiz is not checked against a syllabus.
- The Android build uses Capacitor (`@capacitor/core`). The web build is the supported path.

## License

Private project. All rights reserved.
