# Quiz Gm

GABECE / WASSCE practice app: topic quizzes, 165 past papers, hearts, XP and streaks.

- `backend/` — Spring Boot 3 (Java 21, Maven): REST API, sign-in, grading, PostgreSQL via Flyway.
- `frontend/` — the React app (Vite). It builds into `dist/`, which the backend serves.

## Run it

```bash
cp .env.example .env              # then set DATABASE_PASSWORD
docker compose up --build        # http://localhost:8080
```

Or by hand (needs Java 21, Node 22 and a Postgres database and user named `quizgm`; put its password in `DATABASE_PASSWORD`):

```bash
cd frontend && npm ci && npm run build     # writes ../dist
cd ../backend && mvn spring-boot:run       # http://localhost:8080
```

On first start the backend seeds the practice quizzes and imports every past paper in
`backend/src/main/resources/seed/papers/`. A changed paper file is re-imported on the next start.

## Settings

Set these as environment variables (see `.env.example`); they replace the old WordPress settings screen.

| Variable | What it does |
| --- | --- |
| `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD` | Postgres connection |
| `QUIZGM_APP_URL` | Public origin, e.g. `https://quiz.gm` (used for Google sign-in redirects) |
| `QUIZGM_CODE_SECRET` | Secret for the emailed 6-digit codes. Set it, or codes stop working after a restart |
| `QUIZGM_ADMIN_EMAIL`, `QUIZGM_ADMIN_PASSWORD` | Creates the first staff account (role `ADMIN`) |
| `QUIZGM_GOOGLE_CLIENT_ID`, `QUIZGM_GOOGLE_CLIENT_SECRET` | Google sign-in. Redirect URI: `<app url>/api/google/callback` |
| `QUIZGM_TURNSTILE_SITE_KEY`, `QUIZGM_TURNSTILE_SECRET` | Cloudflare Turnstile on sign-in, sign-up and reset |
| `QUIZGM_RESEND_API_KEY`, `QUIZGM_RESEND_FROM` | Sends the code emails through Resend |
| `QUIZGM_LOG_EMAIL_CODES=true` | Development only: logs emails instead of sending them |
| `COOKIE_SECURE=true`, `FORWARD_HEADERS=native` | Behind HTTPS and a reverse proxy such as nginx |

## API

Everything is under `/api` with the same paths and JSON as the old `wp-json/quizgm/v1` routes, so the
frontend did not change. Sign-in is an HttpOnly session cookie stored in Postgres (Spring Session), and
every write sends the CSRF token as `X-WP-Nonce`, refreshed in the `X-Quizgm-Nonce` response header.

Staff endpoints (role `ADMIN`): `GET /api/admin/users?sort=last_sign_in|joined|xp&page=1`,
`GET /api/admin/users/{id}/attempts`, `PUT /api/admin/users/{id}/role` with `{"role":"PRO"}`.

## Tests

`cd backend && mvn verify` runs the API flow test against the Postgres above. CI runs it on every push,
plus the frontend build.
