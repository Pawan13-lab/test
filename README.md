# LearnPath

> A learning-first alternative to YouTube.

LearnPath combines the content library of YouTube with structured learning paths, progress tracking, notes, quizzes, and AI-assisted learning.

Instead of encouraging users to continuously watch recommended videos, LearnPath is designed around a simple principle:

**Learn → Practice → Complete → Unlock the Next Topic**

## Features

* Real YouTube educational video search
* Structured learning roadmaps
* Manual roadmap creation
* AI-generated learning paths
* Prerequisite-based topic unlocking
* Learning progress tracking
* Video completion tracking
* Side-by-side video and notes workspace
* Notes and reflections
* Quizzes and practice
* AI Video Tutor
* AI-assisted notes
* User accounts
* PostgreSQL persistence
* Secure backend API

## Production Deployment

The frontend uses the local Vite proxy by default. For a separately hosted backend, set this frontend build variable in your hosting provider:

```text
VITE_API_URL=https://api.yourdomain.com/api
```

Set these variables on the backend host instead. Do not commit their values to GitHub:

```text
DATABASE_URL=your_postgres_connection_string
JWT_SECRET=your_secure_secret
CORS_ORIGIN=https://yourdomain.com
YOUTUBE_API_KEY=your_youtube_key
OPENAI_API_KEY=your_ai_key
```

Use `https://yourdomain.com` for the frontend and `https://api.yourdomain.com` for the backend API.

### Docker Deployment

For a single-server deployment, copy `.env.production.example` to `.env`, replace every placeholder, then run:

```powershell
docker compose -f docker-compose.production.yml up -d --build
```

The included Nginx container serves the frontend and proxies `/api` to the backend. Point your domain's DNS `A` record to the server's public IP, then add HTTPS using your hosting provider or a reverse proxy such as Caddy or Nginx with Let's Encrypt.
## Tech Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* React Router

### Backend

* Node.js
* TypeScript
* REST API

### Database

* PostgreSQL
* Prisma ORM

### External Services

* YouTube Data API
* OpenAI API

## Project Structure

```text
learnpath/
├── client/
│   ├── src/
│   └── ...
│
├── server/
│   ├── src/
│   ├── prisma/
│   ├── .env.example
│   └── ...
│
├── .gitignore
├── README.md
└── ...
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/LearnPath.git
cd LearnPath
```

### 2. Install dependencies

```bash
npm install
```

If the frontend and backend use separate package files, install their dependencies as required by the project structure.

### 3. Configure environment variables

Create:

```text
server/.env
```

based on:

```text
server/.env.example
```

Example:

```env
DATABASE_URL=
YOUTUBE_API_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=
```

**Never commit `.env` to GitHub.**

### 4. Start PostgreSQL

If the project uses Docker:

```bash
docker compose up -d
```

### 5. Generate the database client

```bash
npx prisma generate
```

### 6. Run database migrations

```bash
npx prisma migrate dev
```

### 7. Start LearnPath

```bash
npm run dev
```

The exact commands may differ depending on the current project configuration.

## API Keys

LearnPath uses external APIs for content and AI functionality.

### YouTube

The YouTube API key must remain on the server.

```env
YOUTUBE_API_KEY=your_key_here
```

### OpenAI

The OpenAI API key must also remain on the server.

```env
OPENAI_API_KEY=your_key_here
```

Never put these keys directly into React components or other frontend code.

## Database

LearnPath uses PostgreSQL to store account and learning data.

Examples of stored data include:

* users
* roadmaps
* roadmap nodes
* prerequisites
* video references
* learning progress
* notes
* reflections
* quizzes
* quiz results
* learning activity

## Learning Model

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
