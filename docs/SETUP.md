# Setup Instructions

## Prerequisites

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas connection string
- npm

## Installation

```bash
npm run install:all
```

## Environment

Create `server/.env`:

```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_skill_tracking
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Optional `client/.env`:

```bash
VITE_API_URL=http://localhost:5000/api
```

## Seed Data

```bash
npm run seed
```

Seeded users:

- Admin: `admin@skillsmart.test` / `Admin@12345`
- Student: `student@skillsmart.test` / `Student@12345`

## Development

```bash
npm run dev
```

Open:

- React app: `http://localhost:5173`
- Express API: `http://localhost:5000/api/health`

## Production Build

```bash
npm run build
npm start
```

For production, set a strong `JWT_SECRET`, restrict `CLIENT_URL`, use HTTPS, and run MongoDB with authentication enabled.
