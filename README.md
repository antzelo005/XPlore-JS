# EkpLog

Educational web application for learning JavaScript with:
- `React + Vite` frontend
- `Node.js + Express` backend
- `PostgreSQL` database

The project is aligned with the assignment topic `Educational Software for Learning a Programming Language`, with JavaScript as the selected language.

## Features

- Rich lesson content across multiple JavaScript units
- Per-unit quizzes and cross-unit review quiz
- User authentication with register/login
- Progress tracking stored in PostgreSQL
- Unit visit tracking with duration recording
- Adaptive learning paths based on quiz performance
- Locked/unlocked lesson flow
- Dashboard statistics, weak topics, frequent mistakes, and recommendations

## Project Structure

- `server.js`: Express application entry point
- `routes/`: API routes and learning logic
- `db/init.sql`: database schema
- `db/seed.sql`: seed content and quiz data
- `client/`: React frontend
- `design.md`: older design notes
- `PROJECT_OVERVIEW.md`: assignment-oriented overview of the final implementation

## Requirements

- Node.js 18+
- PostgreSQL
- `psql` available in the terminal

## Setup

1. Install dependencies:

```powershell
npm install
npm install --prefix client
```

2. Configure `.env`:

```env
PORT=4000
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/ekplog
JWT_SECRET=ChangeThisSecret
FRONTEND_URL=http://localhost:5173
```

3. Create the database if it does not already exist:

```powershell
createdb ekplog
```

4. Initialize schema and seed data.

In `PowerShell`:

```powershell
psql $env:DATABASE_URL -f db/init.sql
psql $env:DATABASE_URL -f db/seed.sql
```

In `cmd`:

```bat
psql "%DATABASE_URL%" -f db\init.sql
psql "%DATABASE_URL%" -f db\seed.sql
```

If your shell does not already have `DATABASE_URL` loaded from `.env`, set it manually first or pass explicit `-h/-U/-d` connection values.

## Run

Backend:

```powershell
npm run dev
```

Frontend:

```powershell
npm run client
```

Frontend default URL:

- `http://localhost:5173`

Backend default URL:

- `http://localhost:4000`

## Verification Checklist

- Register a new user
- Login with the created user
- Open Unit 1
- Confirm later locked units show a friendly lock message
- Start a unit visit, remain on the lesson briefly, then leave
- Submit a unit quiz
- Open the review quiz
- Check dashboard statistics and recommendations
- Check weak topics and frequent mistakes after wrong answers

## Scripts

- `npm start`: start backend server
- `npm run dev`: start backend with nodemon
- `npm run client`: start Vite frontend
- `npm run install-all`: install backend and frontend dependencies
- `npm run build --prefix client`: production frontend build

## Notes

- `db/init.sql` must run before `db/seed.sql`
- Do not run schema and seed in parallel
- The frontend build output under `client/dist/` is generated and ignored
