# XPlore JS

> An adaptive JavaScript learning platform built with React, Express, and PostgreSQL.

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Runtime-Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/API-Express-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

## Overview

**XPlore JS** is a full-stack educational web application for learning JavaScript through structured lesson content, guided quizzes, review activities, and progress analytics.

The platform is designed to do more than deliver multiple-choice questions. It combines lesson material, adaptive quiz behavior, learning-path control, visit tracking, and user-facing analytics into a single study workflow. Learners can register, explore units in sequence, take quizzes, receive targeted recommendations, and monitor their progress through a personalized dashboard.

## Features

Implemented features in the current codebase:

- User authentication with register, login, and JWT-protected routes
- Structured learning units with rich lesson content
- Unit-specific quizzes
- Cross-unit review quizzes
- Adaptive learning bands: remedial, guided, and advanced
- Locked/unlocked progression between units
- Hint-supported quiz experience
- Visit tracking and lesson duration tracking
- Progress tracking stored in PostgreSQL
- Dashboard analytics for attempts, scores, completion, and learning time
- Weak topics detection based on question-level performance
- Frequent mistakes tracking from detailed answer records
- Recommendation system with explanatory reasons
- Bonus challenge behavior for stronger learners

## Screenshots

> Replace the placeholders below with real screenshots before publishing the repository publicly.

**Login Screen**
<img width="1866" height="911" alt="image" src="https://github.com/user-attachments/assets/a84cf67b-ff95-47d6-be49-afb3c60150f3" />


**Dashboard**
<img width="1865" height="915" alt="image" src="https://github.com/user-attachments/assets/0f96ca2e-276d-4339-95b6-1cb256278db1" />
<img width="1858" height="918" alt="image" src="https://github.com/user-attachments/assets/a66f9638-e585-4a29-b7eb-9a156e153dd5" />
<img width="1854" height="915" alt="image" src="https://github.com/user-attachments/assets/49b0574e-4b54-4be8-b38e-acee9f4ad713" />


**Unit Details**
<img width="1859" height="920" alt="image" src="https://github.com/user-attachments/assets/20327f21-d689-47c7-ae29-c65681e5af53" />
<img width="1858" height="917" alt="image" src="https://github.com/user-attachments/assets/3014f152-b891-4427-82d4-f5d5eca383ff" />


**Quiz Flow**
<img width="1860" height="915" alt="image" src="https://github.com/user-attachments/assets/6a53fb82-33bf-4499-870a-803104836641" />
<img width="1863" height="916" alt="image" src="https://github.com/user-attachments/assets/18d16e28-a239-4b92-b309-ad1ca8d68cbf" />
<img width="1859" height="917" alt="image" src="https://github.com/user-attachments/assets/6b330f07-912a-428d-a507-5420a8937ab0" />
<img width="1856" height="916" alt="image" src="https://github.com/user-attachments/assets/8108c9b8-4d96-4d1b-8bfc-25e05c7a4e76" />

**Statistics**
<img width="1277" height="387" alt="image" src="https://github.com/user-attachments/assets/2706c53b-351c-4a8a-866a-ddc9e675b2f5" />
<img width="818" height="908" alt="image" src="https://github.com/user-attachments/assets/bf52bea6-37dc-4ead-9f68-d23e4b311444" />


## Tech Stack

### Frontend

- React 18
- React Router DOM
- Vite
- Custom CSS

### Backend

- Node.js
- Express
- Helmet
- CORS
- dotenv

### Database

- PostgreSQL
- `pg` Node client

### Security

- JWT authentication
- Password hashing with `bcryptjs`
- Protected API routes via middleware

## System Architecture

XPlore JS follows a classic three-layer web architecture:

- **React frontend** for the user interface and client-side routing
- **Express API** for authentication, lesson delivery, quiz logic, adaptive recommendations, and analytics
- **PostgreSQL** for persistent storage of users, units, attempts, answer details, and visit tracking

```mermaid
flowchart LR
    A[React Frontend] --> B[Express API]
    B --> C[PostgreSQL]
```

## Database Design

The current implementation uses six main tables:

- **`users`**: stores registered learners, email identity, password hash, and visit metadata
- **`units`**: stores lesson content, theory sections, examples, tips, mistakes, practice prompts, and unlock settings
- **`quiz_questions`**: stores unit and review questions, options, correct answers, hints, difficulty, topic, and bonus flags
- **`quiz_attempts`**: stores each quiz submission, score, duration, pass/fail status, adaptive band, and recommended path
- **`question_attempt_details`**: stores per-question correctness, selected answer, correct answer, topic, and difficulty for analytics
- **`unit_visits`**: stores lesson visits, timestamps, completion state, and time spent per unit

This structure supports adaptive learning, weak-topic analysis, frequent mistake detection, and time-based progress tracking.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/XPlore-JS.git
cd XPlore-JS
```

### 2. Install dependencies

Backend dependencies:

```bash
npm install
```

Frontend dependencies:

```bash
npm install --prefix client
```

### 3. Set up PostgreSQL

Create the database:

```bash
createdb ekplog
```

### 4. Configure environment variables

Create a `.env` file in the project root.

### 5. Initialize the schema

In **PowerShell**:

```powershell
psql $env:DATABASE_URL -f db/init.sql
psql $env:DATABASE_URL -f db/seed.sql
```

In **cmd**:

```bat
psql "%DATABASE_URL%" -f db\init.sql
psql "%DATABASE_URL%" -f db\seed.sql
```

If your shell does not already expose `DATABASE_URL`, use explicit PostgreSQL credentials with `psql -h ... -U ... -d ...`.

### 6. Start the backend

```bash
npm run dev
```

### 7. Start the frontend

```bash
npm run client
```

Frontend default URL:

```text
http://localhost:5173
```

Backend default URL:

```text
http://localhost:4000
```

## Environment Variables

```env
PORT=4000
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/ekplog
JWT_SECRET=ChangeThisSecret
FRONTEND_URL=http://localhost:5173
```

## Usage Flow

The current product flow is:

1. **Register** a new learner account
2. **Study** an unlocked JavaScript unit
3. **Take** the unit quiz
4. **Receive** adaptive recommendations based on performance
5. **Track** progress, weak topics, mistakes, and learning time in the dashboard

## Adaptive Learning

Adaptive behavior is implemented directly in the backend logic and reflected in the frontend quiz and dashboard flows.

- **Remedial**: users below 60% are guided toward easier question sets and review-oriented recommendations
- **Guided**: users between 60% and 85% follow the normal progression path
- **Advanced**: users above 85% can unlock stronger follow-up recommendations and bonus-style quiz behavior
- **Hints**: quiz questions include optional hints, which are available to support learners during assessment
- **Unlock system**: later units remain locked until the learner reaches the required threshold in the previous unit
- **Bonus challenges**: stronger performance enables advanced challenge messaging and harder question emphasis

## Project Structure

<details>
<summary>Folder tree</summary>

```text
XPlore-JS/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProgressCard.jsx
│   │   │   ├── TopNav.jsx
│   │   │   └── UnitCard.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Quiz.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ReviewQuiz.jsx
│   │   │   └── UnitDetails.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── auth.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
├── db/
│   ├── init.sql
│   ├── pool.js
│   ├── seed.sql
│   └── update_content.sql
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── dashboard.js
│   ├── learning.js
│   ├── progress.js
│   └── units.js
├── .env
├── .gitignore
├── PROJECT_OVERVIEW.md
├── README.md
├── design.md
├── package.json
└── server.js
```

</details>

## Future Improvements

Planned or natural next-step enhancements for the platform include:

- Instructor or admin dashboard
- Richer media content with real lesson images and videos
- LLM-based tutor or guided explanation assistant
- More advanced analytics and longitudinal learner reports

## Author

**Angelo Bordeianu**
