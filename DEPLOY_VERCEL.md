# Deploying MediTrack to Vercel

Your project is pre-configured for **Vercel** in two ways:
- **Option A (Recommended): Single Full-Stack Project** (Frontend + `/api` serverless backend under one URL)
- **Option B: Separate Frontend & Backend Projects** (Deploy `backend/` and `frontend/` independently)

---

## Step 1: Set Up MongoDB Atlas (Required for Permanent Cloud Persistence)
Vercel serverless functions have an ephemeral filesystem (`/tmp`), so for permanent cloud storage:
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Vercel can connect.
3. Under **Database Access**, create a database user and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/meditrack?retryWrites=true&w=majority
   ```
*(If `MONGODB_URI` is omitted, the backend temporarily uses `/tmp/meditrack_db.json` per serverless instance.)*

---

## Step 2: Push Your Project to GitHub
From `c:\Users\ashis\OneDrive\Desktop\Arshad`:
```bash
git init
git add .
git commit -m "Prepare MediTrack for Vercel deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/meditrack.git
git push -u origin main
```

---

## Option A: Deploy as a Single Vercel Project (Recommended)
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Keep **Root Directory** as `./` (root). Vercel will automatically detect `vercel.json` and `api/index.js`.
3. Add **Environment Variables**:
   - `JWT_SECRET` = `any_long_random_secret_string`
   - `MONGODB_URI` = your MongoDB Atlas connection string
4. Click **Deploy**.
   - Frontend loads at `https://<your-app>.vercel.app`
   - Backend API serves at `https://<your-app>.vercel.app/api/...`
   - Demo profiles (`arshad@gmail.com` / `Arshad123`, `ayesha@gmail.com` / `Ayesha123`, `imran@gmail.com` / `Imran123`) auto-seed on first request!

---

## Option B: Deploy `backend/` and `frontend/` as Two Separate Vercel Projects
1. **Deploy Backend (`backend/`):**
   - Import the repo in Vercel and set **Root Directory** to `backend`.
   - Add Environment Variables: `JWT_SECRET`, `MONGODB_URI`, and `FRONTEND_URL` (set after deploying frontend).
   - Deploy and copy the backend URL (e.g. `https://meditrack-api.vercel.app`).
2. **Deploy Frontend (`frontend/`):**
   - Import the same repo again in Vercel and set **Root Directory** to `frontend`.
   - Framework Preset: **Vite** (`npm run build`, output `dist`).
   - Add Environment Variable:
     - `VITE_API_URL` = `https://meditrack-api.vercel.app/api`
   - Deploy!
