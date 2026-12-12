# MediTrack – Personal Medicine & Health Reminder System

MediTrack is structured as two separate, independent applications:

- **`backend/`** — Node.js + Express.js + MongoDB REST API (with persistent JSON datastore fallback in `backend/data/db.json`)
- **`frontend/`** — React.js + Vite SPA communicating with the backend API via `VITE_API_URL`

---

## Project Structure

```text
Arshad/
├── backend/                  # Independent Express + MongoDB API Server
│   ├── config/db.js          # Database connection
│   ├── models/               # Mongoose schemas (User, Medicine, DoseLog, StockLog)
│   ├── routes/               # REST API routes (auth, medicines, doses, dashboard)
│   ├── middleware/auth.js    # JWT authentication middleware
│   ├── services/store.js     # Unified MongoDB / JSON datastore layer
│   ├── data/seedData.js      # Pre-seeded data generator
│   ├── seed.js               # Database seed script
│   ├── index.js              # Backend server entrypoint (Port 5000)
│   ├── .env                  # Backend environment config
│   └── package.json          # Backend dependencies & scripts
│
├── frontend/                 # Independent React + Vite Frontend App
│   ├── src/
│   │   ├── api.js            # Backend REST API client
│   │   ├── context/          # Auth & reminder alert state
│   │   ├── components/       # Layout, MedicineModal, ReminderToast
│   │   └── pages/            # Dashboard, Medicines, Reminders, Stock, History, Profile, Login, Register
│   ├── index.html
│   ├── vite.config.js        # Vite dev server & /api proxy (Port 5173)
│   ├── .env                  # Frontend environment config (VITE_API_URL)
│   └── package.json          # Frontend dependencies & scripts
│
└── package.json              # Optional workspace convenience scripts
```

---

## Demo Account (Pre-Seeded Data)
- **Email:** `arshad@gmail.com`
- **Password:** `Arshad123`

---

## Running Backend & Frontend Separately

### 1. Start the Backend (`backend/`)
```bash
cd backend
npm install
npm run seed    # Optional: seeds arshad@gmail.com & sample data
npm start       # Runs on http://localhost:5000
```

### 2. Start the Frontend (`frontend/`)
In a separate terminal:
```bash
cd frontend
npm install
npm run dev     # Runs on http://localhost:5173
```

Or from the root directory:
- `npm run backend`
- `npm run frontend`
