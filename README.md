# Ledger — To-Do List with Reminders (MERN Stack)

A full-stack task manager built with **MongoDB, Express, React, and Node.js**.
Users register/log in, create tasks with due dates and reminders, and get
notified (browser notification + in-app toast) when a reminder is due.



---

## What's included

- **Auth**: register/login with hashed passwords (bcrypt) + JWT, protected routes
- **CRUD**: create, read, update, delete tasks, each scoped to the logged-in user
- **Reminders**: set a due date and a separate reminder time per task; the app
  polls for due reminders and fires a browser notification + in-app toast
- **Filtering & search**: All / Pending / Completed tabs, priority badges, text search
- **UI/UX**: a custom light "notebook/ledger" theme (not a default template),
  responsive down to mobile, visible focus states, reduced-motion support

## Tech stack

| Layer    | Tech                                   |
|----------|-----------------------------------------|
| Frontend | React 18, Vite, React Router, Axios     |
| Backend  | Node.js, Express                        |
| Database | MongoDB + Mongoose                      |
| Auth     | JWT + bcrypt                            |

## Project structure

```
todo-app/
├── backend/          Express API (auth + task CRUD)
└── frontend/          React app (Vite)
```

---

## 1. Run it locally

### Prerequisites
- Node.js 
- A MongoDB database — either local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (recommended, and required for step 3)

### Backend

```bash
cd backend
cp .env.example .env
# edit .env — set MONGO_URI and a random JWT_SECRET
npm install
npm run dev          # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env  # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev           # starts on http://localhost:5173
```

Open `http://localhost:5173`, register an account, and start adding tasks.

---

## 2. Push it to your own GitHub repo

From the `todo-app` folder:

```bash
git init
git add .
git commit -m "Initial commit: MERN to-do list with reminders"
```


```bash
gh repo create todo-app-with-reminders --public --source=. --remote=origin
```

If you created it on the website instead, connect and push manually:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

Your repo link will be:
`https://github.com/<your-username>/<your-repo>`

---

## 3. Deploy it for a live URL

The cleanest free-tier path is: **MongoDB Atlas** (database) + **Render**
(backend) + **Vercel** (frontend). All three have generous free tiers and
connect directly to your GitHub repo — no local deploy CLI needed.

### 3a. Database — MongoDB Atlas
1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas/register).
2. Database Access → add a user with a password.
3. Network Access → add `0.0.0.0/0` (allow access from anywhere) so Render can connect.
4. Get your connection string ("Connect" → "Drivers") — this is your `MONGO_URI`.

### 3b. Backend — Render
1. [render.com](https://render.com) → New → **Web Service** → connect your GitHub repo.
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE=7d`, `CLIENT_URL` (fill this in after step 3c), `NODE_ENV=production`
6. Deploy. You'll get a URL like `https://ledger-api.onrender.com`.

### 3c. Frontend — Vercel
1. [vercel.com](https://vercel.com) → Add New → Project → import the same GitHub repo.
2. Root directory: `frontend`
3. Framework preset: Vite (auto-detected)
4. Environment variable: `VITE_API_URL=https://ledger-api.onrender.com/api` (your Render URL from 3b, with `/api`)
5. Deploy. You'll get a URL like `https://ledger-app.vercel.app`.

### 3d. Close the loop
Go back to Render → your backend's environment variables → set
`CLIENT_URL=https://ledger-app.vercel.app` (your Vercel URL) → redeploy the
backend so CORS allows requests from your live frontend.

Your live app link is your Vercel URL — that's what you share as the "deploy link."


---

## API reference

| Method | Route                          | Auth | Description                     |
|--------|---------------------------------|------|----------------------------------|
| POST   | `/api/auth/register`           | No   | Create an account                |
| POST   | `/api/auth/login`              | No   | Log in, returns a JWT            |
| GET    | `/api/auth/me`                 | Yes  | Current user                     |
| GET    | `/api/tasks`                   | Yes  | List tasks (`?status=&priority=&search=`) |
| POST   | `/api/tasks`                   | Yes  | Create a task                    |
| GET    | `/api/tasks/:id`               | Yes  | Get one task                     |
| PUT    | `/api/tasks/:id`                | Yes  | Update a task                    |
| DELETE | `/api/tasks/:id`                | Yes  | Delete a task                    |
| GET    | `/api/tasks/reminders/due`      | Yes  | Tasks whose reminder time has passed |
| PATCH  | `/api/tasks/:id/reminder-sent`  | Yes  | Mark a reminder as acknowledged  |

## What this project demonstrates
- Full CRUD against MongoDB via Mongoose, scoped per authenticated user
- JWT-based authentication with hashed passwords and protected routes/middleware
- A scheduled/polled reminder mechanism triggering browser + in-app notifications
- A cleanly separated REST API consumed by a React SPA with client-side routing

## Possible extensions
- Email reminders via a transactional email service (e.g. Resend, SendGrid) + `node-cron`
- Push notifications via a service worker so reminders fire even when the tab is closed
- Recurring tasks, tags/labels, drag-to-reorder
