# ছবিকথা (working title)

Entry for the SEU CS Spark 2026 hackathon, online preliminary round (30-31 December 2026).

**Domain B: SDG 10, Reduced Inequalities. UN Target 10.2.**

A web app that helps deaf patients and doctors in Bangladesh understand each other through pictures and simple Bangla: before, during and after a visit.

It does not diagnose, suggest medicines or translate sign language.

**Status:** early development. Only the home page works so far.

## Run it locally

Needs Node.js 20.9 or newer (built with 26.15.1).

```bash
npm install
npm run dev
```

Open http://localhost:3000. Other commands: `npm run build`, `npm start`, `npm run lint`.

## Third-party and AI disclosure

| Item | Version | Used for |
|---|---|---|
| Next.js | 16.5.3 | Web framework. The config files started from the official `create-next-app` template |
| React | 19.3.1 | User interface |
| Tailwind CSS | 4.3.3 | Styling |
| TypeScript, ESLint | 5.9.3, 10.17.0 | Type checking and linting |
| Noto Sans Bengali (Google Fonts) | - | Bangla font |
| Claude Code (Anthropic) | - | Generative AI assistant: helped research and compare ideas, and wrote the code and documentation so far |

The project idea was chosen and the scope decided by the team. This section is updated as the project grows.
