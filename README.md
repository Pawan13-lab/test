# LearnPath

LearnPath is a learning-first alternative to YouTube built for focused study, roadmap-based progression, and structured learning outcomes.

Instead of endless feed scrolling, the app turns videos into guided learning sessions with progress tracking, notes, quizzes, and AI-assisted tutoring.

## Highlights

- Structured learning paths with prerequisite-based unlocks
- Guest mode with local persistence for immediate use
- Cloud migration to PostgreSQL once the user signs up
- Video study workspace with notes and reflection prompts
- Quiz and progress tracking for each topic
- AI-powered learning support for notes and explanations

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL

### Integrations
- YouTube Data API
- OpenAI-compatible API
- JWT-based authentication

## Project Structure

```text
test/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   └── types/
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   ├── src/
│   ├── .env
│   ├── .env.example
│   └── test-auth-isolation.ts
├── docker-compose.yml
├── Dockerfile
├── nginx.conf
└── README.md
```

## Prerequisites

- Node.js 18+
- npm
- Docker Desktop (recommended for PostgreSQL)
- A YouTube Data API key
- An OpenAI-compatible API key if AI features are enabled

## Setup

### 1. Install dependencies

From the project root:

```bash
npm install
```

Then install the backend dependencies:

```bash
cd server
npm install
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cd server
copy .env.example .env
```

Then update the values in `server/.env`:

```env
DATABASE_URL="postgresql://learnpath:learnpath_password@localhost:5432/learnpath?schema=public"
YOUTUBE_API_KEY=your_youtube_api_key_here
JWT_SECRET=your_secure_jwt_secret_here
CORS_ORIGIN=http://localhost:5173
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```

> The app is configured to work with a local PostgreSQL database using Docker.

### 3. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

### 4. Run Prisma generate and migrations

```bash
cd server
npx prisma generate
npx prisma migrate dev
```

### 5. Start the app

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend in a second terminal:

```bash
cd test
npm run dev
```

The frontend typically runs on `http://localhost:5173` and the backend on `http://localhost:3001`.

## Development Notes

- The frontend uses Vite and is intended to run separately from the backend.
- The backend exposes REST endpoints for auth, notes, roadmaps, AI, progress, and YouTube content.
- Guest mode works without login and stores data locally in the browser.
- User signup/login can trigger migration of local guest data into the database.

## Useful Scripts

### Root frontend

```bash
npm run dev
npm run build
```

### Backend

```bash
cd server
npm run dev
npm run build
npm run db:migrate
```

## License

This project is for local development and learning purposes unless a separate license is added by the project owner.

A roadmap is organized as a prerequisite graph.

For example:

```text
Mathematical Foundations
          ↓
   Laplace Transform
          ↓
   Transfer Functions
          ↓
       Stability
          ↓
      Root Locus
          ↓
      PID Control
```

A topic becomes available when its prerequisites have been completed.

The learner therefore progresses through a structured path rather than an endless recommendation feed.

## Development Philosophy

LearnPath is deliberately designed to avoid common addictive video-platform patterns.

The application does not aim to maximize watch time.

It avoids:

* Shorts
* infinite scrolling
* autoplay
* endless recommendations
* engagement-based loops

Instead, the interface encourages focused learning.

## Roadmap

### Phase 1

Frontend foundation

### Phase 2

YouTube integration

### Phase 3

Interactive roadmap creation

### Phase 4

Progress and completion

### Phase 5

Notes and active learning

### Phase 6

AI learning paths and AI tutor

### Phase 7

Database and user accounts

## Security

Never commit:

```text
.env
```

or any file containing:

* API keys
* database passwords
* authentication secrets
* other private credentials

Use:

```text
.env.example
```

for documenting required environment variables.

## Status

LearnPath is under active development.

Features and project structure may change as development continues.

## License

Choose a license appropriate for the project before making the repository public.
