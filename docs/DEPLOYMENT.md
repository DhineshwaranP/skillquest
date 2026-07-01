# Deployment Guide

Use this setup to host SkillQuest online.

## 1. Push to GitHub

```powershell
git init
git add .
git commit -m "Deploy SkillQuest"
```

Create a GitHub repository, then push this project to it.

## 2. Create MongoDB Atlas Database

Create a free MongoDB Atlas cluster and copy the connection string. Use a database name like `skillquest`.

Example:

```text
mongodb+srv://username:password@cluster.mongodb.net/skillquest
```

## 3. Deploy Backend on Render

Render can read `render.yaml` from this repository.

Set these environment variables on Render:

```text
MONGO_URI=your_mongodb_atlas_connection_string
CLIENT_URL=https://your-vercel-site.vercel.app
JWT_SECRET=render-can-generate-this-or-use-a-long-secret
JWT_EXPIRES_IN=7d
NODE_ENV=production
```

Backend health check:

```text
https://your-render-service.onrender.com/api/health
```

## 4. Deploy Frontend on Vercel

Import the GitHub repository into Vercel and choose the `client` folder.

Set this Vercel environment variable:

```text
VITE_API_URL=https://your-render-service.onrender.com/api
```

Build settings are already stored in `client/vercel.json`.

## 5. Final Check

After Vercel gives you the frontend URL, copy it into Render as `CLIENT_URL`, redeploy the backend, then open the Vercel website.