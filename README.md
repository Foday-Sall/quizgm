# Quiz Gm

GABECE / WASSCE practice app: topic quizzes, 165 past papers, hearts, XP and streaks.

- `backend/` — Spring Boot 3 (Java 21, Maven): REST API under `/api`.
  - Spring Data JPA (Hibernate) on PostgreSQL, with Flyway for the schema
  - Spring Security, Spring Session (sessions in Postgres) and its OAuth2 client for Google sign-in
  - Bean Validation for request checks, Bucket4j for rate limits shared through Postgres
  - Lombok for constructors and accessors, springdoc-openapi for API docs, Actuator for health checks
  - Tests use Testcontainers, so they start their own Postgres in Docker
- `frontend/` — the React app (Vite), deployed on Vercel.

## How the two fit together

Vercel serves the frontend and forwards `/api/*` and `/wassce-papers/*` to the backend (`frontend/vercel.json`).
To the browser it is one site, so the session cookie works and no CORS is needed. On start the frontend
calls `GET /api/session` for its nonce, signed-in user and Turnstile key.

## Deploy

**Backend** (any server with Docker, e.g. the VPS): `cp .env.example .env`, fill it in, then `docker compose up -d --build`.
Put it behind HTTPS on its own domain (e.g. `https://api.quiz.gm`).

**Frontend** (Vercel): import this repo, set **Root Directory** to `frontend`. In `frontend/vercel.json`, replace
`https://api.quiz.gm` with your backend's address. Then set `QUIZGM_APP_URL` on the backend to the Vercel site's
address (e.g. `https://quiz.gm`), because Google sign-in redirects there.

## Develop

```bash
cp .env.example .env && docker compose up -d db     # Postgres for running the app (tests start their own)
cd backend && mvn spring-boot:run                     # API on :8080
cd frontend && npm ci && npm run dev                  # app on :5173, /api proxied to :8080
```

On first start the backend seeds the practice quizzes and imports every past paper in
`backend/src/main/resources/seed/papers/`. A changed paper file is re-imported on the next start.

## Backend settings

Environment variables (see `.env.example`); they replace the old WordPress settings screen.

| Variable | What it does |
| --- | --- |
| `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD` | Postgres connection |
| `QUIZGM_APP_URL` | The frontend's public address, e.g. `https://quiz.gm` (Google sign-in redirects) |
| `QUIZGM_CODE_SECRET` | Secret for the emailed 6-digit codes. Set it, or codes stop working after a restart |
| `QUIZGM_ADMIN_EMAIL`, `QUIZGM_ADMIN_PASSWORD` | Creates the first staff account (role `ADMIN`) |
| `QUIZGM_GOOGLE_CLIENT_ID`, `QUIZGM_GOOGLE_CLIENT_SECRET` | Google sign-in. Redirect URI: `<app url>/api/oauth2/callback/google` |
| `QUIZGM_TURNSTILE_SITE_KEY`, `QUIZGM_TURNSTILE_SECRET` | Cloudflare Turnstile on sign-in, sign-up and reset |
| `QUIZGM_RESEND_API_KEY`, `QUIZGM_RESEND_FROM` | Sends the code emails through Resend |
| `QUIZGM_LOG_EMAIL_CODES=true` | Development only: logs emails instead of sending them |
| `COOKIE_SECURE=true`, `FORWARD_HEADERS=native` | In production, behind HTTPS and Vercel's proxy |
| `SPRINGDOC_API_DOCS_ENABLED=false` | Hides the API docs |

## API

Interactive docs: `/swagger-ui.html` on the backend. Health check for Docker or uptime monitors: `/actuator/health`.

The same paths and JSON as the old `wp-json/quizgm/v1` routes, now under `/api`. Every write sends the
CSRF token as `X-WP-Nonce`, refreshed in the `X-Quizgm-Nonce` response header.

Staff endpoints (role `ADMIN`): `GET /api/admin/users?sort=last_sign_in|joined|xp&page=1`,
`GET /api/admin/users/{id}/attempts`, `PUT /api/admin/users/{id}/role` with `{"role":"PRO"}`.

## Tests

`cd backend && mvn verify` runs the API flow test (needs Docker for Testcontainers). CI runs it on every push, plus the frontend build.

## Past papers (locked)

The 165 WASSCE objective papers (2000 to 2025, 9,280 questions, 7 subjects) are stored as UTF-8 SQL in
`backend/src/main/resources/seed/wassce/<subject>/<year>.sql` (large papers are split into `<year>-1.sql`, `<year>-2.sql`).
They are the original upload, converted once by `tools/wassce_to_sql.py`, and are locked three ways:

- `MANIFEST.sha256` lists the SHA-256 of every file, and `PaperLock.MANIFEST_SHA256` pins the manifest itself.
  On start-up the backend recomputes them and refuses to run if any file was changed, added or removed.
- CI job `papers-locked` re-checks the hashes and diffs the folder against the git tag `wassce-original-v1`.
- `.gitattributes` stops git from rewriting line endings (a rewrite would change the hashes).

On a new server the papers import on first start; on an old one, papers outside the locked set are removed.
A few papers have no answer key in the source (English 2021, and English 2004 questions 31 to 70 and 84a/84b);
those questions are stored without an answer and the app marks them as unanswered.

