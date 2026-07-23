# 📚 Bookshelf — Library Management System

A full-stack personal library tracker where users manage their own book collection, organized by genre and reading status, with an AI-powered assistant for querying library data, personalized recommendations, and an admin analytics dashboard.

## Features

### Core
- User registration and login (JWT-based auth)
- Add, edit, and delete books (title, author, genre, price, page count, reading status)
- Books organized into shelves by genre
- Filter by reading status (want to read / reading / completed)
- Admin dashboard: manage all users (change roles, delete accounts) and all books across every user

### AI-Powered
- **AI Query Agent** — a chat assistant (💬 bubble, bottom-right) that answers natural-language questions about the library:
  - Scoped by role: regular users see their own data, admins can query library-wide (e.g. "who owns the most books?")
- **Recommendation Engine** — hybrid content-based (genre history) + collaborative filtering (what similar readers own) + popularity fallback for new users. Suggestions appear at the bottom of your shelf and are one click away from being added (pre-filled add-book form).
- **Library Insights** (admin only) — genre/status breakdowns, growth trend over time, price-vs-pages correlation, top readers leaderboard, and auto-generated plain-English insights

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js, Express |
| Database | PostgreSQL via TypeORM — local Docker Postgres in development, [Neon](https://neon.tech) (serverless Postgres) in production |
| AI | Rule-based intent parser + Groq (hosted LLM API), used in every environment |
| Auth | JWT |
| Testing | Jest + Supertest (backend), Jest + React Testing Library (frontend) |
| Containerization | Docker, Docker Compose |

## Project Structure

```
Library_Management_System/
├── client/
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles/
│   ├── Dockerfile
│   ├── package-lock.json
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── db/
│   │   └── seed.sql
│   ├── entities/
│   ├── middleware/
│   ├── node_modules/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── .env
│   ├── .gitignore
│   ├── app.js
│   ├── index.js
│   ├── Dockerfile
│   ├── package-lock.json
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Running Locally (Docker)

```bash
docker compose up --build
```

This starts 3 containers: `postgres`, `backend` (port 5000), `frontend` (port 3000)

**Seed the demo accounts** — the local database starts empty, so run this once to populate it with the accounts listed below:
```powershell
Get-Content server/db/seed.sql | docker compose exec -T postgres psql -U postgres -d library_management
```
(Mac/Linux: `docker compose exec -T postgres psql -U postgres -d library_management < server/db/seed.sql`)

**Demo accounts** (all use password `password123`):
| Email | Role |
|---|---|
| ava@example.com | admin |
| liam@example.com, maya@example.com, noah@example.com, sofia@example.com, ethan@example.com | user |

Each user account (except `ava`) comes pre-loaded with sample books across multiple genres

Open **http://localhost:3000**.

## Running Tests

Backend (36 tests — unit tests for the query parser and AI service, integration tests for auth, books, admin, and recommendations against a real test database):
```bash
docker compose exec backend npm test
```

Frontend (33 tests — unit tests for components and the API client, integration tests for auth context and the login flow):
```bash
docker compose exec frontend npx react-scripts test --watchAll=false
```

## Environment Variables

`.env` is listed in `.gitignore` in order to keep credentials safe.

| Variable | Purpose |
|---|---|
| `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` | Postgres connection — points at the local `postgres` container in development, at Neon's connection details in production |
| `JWT_SECRET` | Signs auth tokens — use a long random string |
| `CLIENT_URL` | Frontend origin, for CORS |
| `GROQ_API_KEY`, `GROQ_MODEL` | Hosted LLM used in production/deployment, in every environment |

## Deployment

- **Database** — [Neon](https://neon.tech), a serverless PostgreSQL provider.
- **Backend** — [Render](https://render.com), Docker web service, connected to Neon via the connection details Neon provides.
- **Frontend** — Render, static site, built with `npm run build` and served from `client/build`.
- **AI** — the backend uses **Groq** as a hosted LLM API, in both local development and production.

Live URL: https://library-management-system-1-redr.onrender.com