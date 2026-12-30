# WorkLoom — Full-Stack Task Management SaaS

![WorkLoom CI](https://github.com/VaishnabiMohanty/Workloom/actions/workflows/ci.yml/badge.svg)

A modern, glassmorphism-styled team workspace built with the **MERN stack** (MongoDB, Express, React/Vite, Node.js) and **Socket.io**.

## Live Demo
- **Frontend:** *(Add your Vercel URL here after deploying)*
- **Demo Account:** Click **Try Live Demo** on the login page (or use `demo@workloom.app` / `demo1234`)

## Key Features
- **One-Click Live Demo:** Pre-populated 10-member team (`WorkLoom Core Team`) with 28 tasks, 3 projects, calendar notes, and chat history. Real signed-up users get an isolated workspace.
- **Auth & RBAC:** JWT authentication with bcrypt password hashing and role-based access (`team_lead`, `member`, `admin`).
- **Real-Time Team Inbox:** Instant team-scoped messaging powered by **Socket.io** alongside a Notifications feed.
- **Kanban Boards & Deadlines:** Personal and team tasks across *To Do*, *In Progress*, and *Done* with priority levels and due dates.
- **Calendar Planning:** Month, Week, and Day views with interactive note editing.
- **Reports & Analytics:** Pure SVG Power BI–style charts with one-click **CSV Export**.
- **Testing & CI:** Backend API smoke tests (`node --test` + `supertest`) and **GitHub Actions** CI build on every push to `main`.

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios, Socket.io Client, Glassmorphism CSS
- **Backend:** Node.js, Express.js, Mongoose, Socket.io, JWT, bcryptjs
- **Database:** MongoDB Atlas
- **Testing & CI:** Node Test Runner, Supertest, GitHub Actions

## Local Setup
- **Backend:** `cd backend && npm install && npm run dev` (requires `.env` with `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT=5000`)
- **Frontend:** `cd frontend && npm install && npm run dev` (requires `.env` with `VITE_API_URL=http://localhost:5000/api`)
- **Smoke Tests:** `cd backend && node --test tests/api.test.js`