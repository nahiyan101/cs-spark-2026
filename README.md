# ছবিকথা (ChobiKotha)

**Speak in pictures, understand in pictures.** A bridge between deaf patients and doctors in Bangladesh.

![Home page with a picture conversation between a patient and a doctor](docs/screenshots/home.jpg)

**Live site:** https://cs-spark-2026.vercel.app (documentation at [/docs](https://cs-spark-2026.vercel.app/docs))

Entry for the SEU CS Spark 2026 hackathon, online preliminary round (30-31 December 2026).

**Domain B: SDG 10, Reduced Inequalities. UN Target 10.2.**

A web app that helps deaf patients and doctors in Bangladesh understand each other through pictures and simple Bangla, before, during and after a visit. It does not diagnose, suggest medicines or translate sign language.

## The problem

A deaf patient without a sign language interpreter may not be able to describe symptoms, answer the doctor or follow the medicine instructions ([TBS News, 23 September 2026](https://www.tbsnews.net/node/1548956)). ছবিকথা gives both sides a shared language of pictures, and checks that the instructions were understood.

## How a visit works

```mermaid
flowchart LR
  A["🏠 Patient taps pictures:<br/>where, what, how long, pain, allergies"] --> B["📱 Hands over the phone<br/>or shows a 6-letter code"]
  B --> C["🩺 Doctor reads the summary,<br/>asks picture questions"]
  C --> D["💊 Medicines and advice<br/>become pictures"]
  D --> E{"🤔 Did the patient<br/>understand?"}
  E -- No --> D
  E -- Yes --> F["📋 Everything stays<br/>on the patient's page"]
```

![Choosing how long it has lasted, answering a question, approving AI advice, and a wrong answer in the understanding check](docs/screenshots/visit.jpg)

Yellow always means the patient and green always means the doctor.

## What works

- **Patient:** describes a problem by tapping pictures (body part, symptom, duration, pain, warnings), then hands over the phone or shows a 6-letter code. Sees medicines and advice as pictures afterwards, prints them, ticks each dose taken today, and sees the days left until the next visit.
- **The patient asks back:** ready messages such as "How much will it cost?", or their own words, in large text. The phone can say them aloud if it has a Bangla voice.
- **Emergency card:** one tap shows "I cannot hear" with the patient's blood group, allergies and current medicines, and large requests such as "call 999 for an ambulance".
- **Doctor:** reads a Bangla summary, asks full-screen picture questions, writes medicines and advice, chooses the day of the next visit, and sees whether the patient understood each medicine and how many earlier doses were missed.
- **AI help for the doctor:** typed advice becomes short picture steps, and a typed question becomes yes/no picture questions. The patient sees them only after the doctor approves.
- **Admin:** manages the pictures and doctor accounts, sees totals (visits, medicines understood, AI use), and resets the demo. Cannot see patient data.

## Demo accounts

All fictional. Password for each: `Demo1234!`

| Role | Email |
|---|---|
| Patient | `patient@demo.test` |
| Doctor | `doctor@demo.test` (then enter the visit code `DEMO24`) |
| Admin | `admin@demo.test` |

## Run it

Needs Node.js 22 or newer (built with 26.15.1). No database installation is needed.

```bash
npm install
npm run build
npm start        # http://localhost:3000
```

Without `DATABASE_URL`, the app uses PGlite (Postgres inside Node) and saves its data in `.data/`. On a server, set `DATABASE_URL` to a Postgres connection string. Tables and demo data are created on the first request.

The AI step needs `OPENAI_API_KEY`, and `OPENAI_BASE_URL` for a proxy. Both are optional: without a key, the doctor's advice is shown as written. For local use, copy `.env.example` to `.env.local`, which git ignores.

## Test it

```bash
npm test           # logic and database tests, in memory
npm run typecheck
npm run lint

npx playwright install chromium   # once; or set PW_CHANNEL=msedge / chrome
npm run build
npm run test:e2e   # full visit in a browser at phone and desktop size, with accessibility checks
```

The live site runs on Vercel with a Neon Postgres database, both in Singapore.

## Code map

| Path | Contents |
|---|---|
| `src/lib/catalog.ts` | Every picture choice and its Bangla label |
| `src/lib/summary.ts`, `medicine.ts`, `validation.ts` | Doctor summary, understanding check, input checks |
| `src/lib/ai.ts`, `steps.ts` | The AI request with its daily limit, and checks on its answer |
| `src/lib/doses.ts`, `day.ts` | Current medicines, the daily ticks, and dates in Bangladesh time |
| `src/lib/totals.ts` | Counts for the admin |
| `src/lib/schema.ts`, `db.ts` | Tables, demo data, database connection |
| `src/lib/users.ts`, `auth.ts`, `visits.ts`, `cards.ts` | Login, sessions, and all database queries |
| `src/app/actions/` | Server actions: every change the browser can request |
| `src/app/(public)`, `src/app/(app)` | Public pages, and pages that need a login |
| `tests/` | Tests |

## Limitations

The full list is on the `/docs` page. The main ones: no deaf person or doctor has tested the app yet, all demo data is invented, there is no connection to any hospital, the app does not check whether a medicine or dose is safe, and AI can make mistakes when it simplifies text.

## Third-party and AI disclosure

| Item | Version | Used for |
|---|---|---|
| Next.js, React | 16.5.3, 19.3.1 | Web framework. Config files started from the official `create-next-app` template |
| Tailwind CSS | 4.3.3 | Styling |
| pg | 8.23.1 | Connection to a Postgres server |
| PGlite | 0.6.4 | Postgres inside Node for local use and tests |
| TypeScript, ESLint, Vitest, Playwright, axe-core | see `package-lock.json` | Development and testing |
| Noto Sans Bengali, Baloo Da 2 (Google Fonts, OFL) | - | Bangla fonts |
| Emoji | - | Pictures, drawn by the visitor's device. The body drawing and the logo were made for this project |

- **Generative AI, Claude Code (Anthropic):** researched and compared ideas, and wrote the code, tests and documentation.
- **Team:** chose the problem and the idea, questioned and rejected earlier ideas, and decided the scope.
- **Demo video:** narration by Google Gemini text-to-speech, screen recording and motion graphics made with scripts written by Claude Code. The people and medicines in it are invented.
- **AI inside the app, OpenAI `gpt-4.1-mini`:** one job only, simplifying the advice and questions the doctor types. It receives that text and nothing else, through an OpenAI-compatible proxy provided by a teammate. The app uses no other outside API and no dataset.
