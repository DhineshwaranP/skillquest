# SkillQuest

A full-stack MERN application for student skill tracking, job-role matching, career guidance, course recommendations, and admin analytics.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Chart.js
- Backend: Node.js, Express.js, JWT auth
- Database: MongoDB with Mongoose

## Quick Start

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env` from `server/.env.example`.

3. Seed sample data:

```bash
npm run seed
```

4. Start both apps:

```bash
npm run dev
```

On Windows, you can also run:

```bash
start-app.bat
```

- Client: http://localhost:5173
- API: http://localhost:5000/api

## Demo Accounts

After seeding:

- Admin: `admin@skillsmart.test` / `Admin@12345`
- Student: `student@skillsmart.test` / `Student@12345`

## Documentation

- [API Documentation](docs/API.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Setup Instructions](docs/SETUP.md)
- [Sample Data](sample-data/sample-data.json)
