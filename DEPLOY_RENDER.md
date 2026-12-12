# Deploying MediTrack to Render

MediTrack includes a **`render.yaml` Blueprint** at the repository root so Render can deploy both your separated **`backend/`** Web Service and **`frontend/`** Static Site automatically.

---

## Option A: One-Click Blueprint Deployment (Recommended)
1. Push your project to GitHub (`main` branch).
2. Log in to [dashboard.render.com](https://dashboard.render.com).
3. Click **New +** &rarr; **Blueprint** and select your GitHub repository.
4. Render automatically reads `render.yaml` and creates two services:
   - **`meditrack-backend`** (Node Web Service from `backend/`, health check `/api/health`)
   - **`meditrack-frontend`** (Static Site from `frontend/`, auto-wired to `meditrack-backend` via `VITE_API_HOST` and SPA rewrite `/* -> /index.html`)
5. When prompted for `MONGODB_URI`, paste your **MongoDB Atlas** connection string (recommended for permanent persistence across free-tier restarts) or leave blank to use the seeded datastore.
6. Click **Apply** to deploy both services!

---

## Option B: Manual Setup on Render (Without Blueprint)
If you prefer creating the two services manually:

### 1. Deploy Backend (`meditrack-backend`)
- **New +** &rarr; **Web Service**
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `JWT_SECRET` = `<any random secret string>`
  - `MONGODB_URI` = `<your MongoDB Atlas connection string>`
- Copy the deployed backend URL (e.g. `https://meditrack-backend.onrender.com`).

### 2. Deploy Frontend (`meditrack-frontend`)
- **New +** &rarr; **Static Site**
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Redirects / Rewrites:** Add rule: Source `/*` &rarr; Destination `/index.html` (`Rewrite`)
- **Environment Variables:**
  - `VITE_API_URL` = `https://meditrack-backend.onrender.com/api`

---

## Demo Accounts (Auto-Seeded)
- **Arshad:** `arshad@gmail.com` / `Arshad123`
- **Ayesha:** `ayesha@gmail.com` / `Ayesha123`
- **Imran:** `imran@gmail.com` / `Imran123`

> **Note:** Render's free Web Service spins down after 15 minutes of inactivity, so the very first request after idle may take ~30 seconds to wake up.
