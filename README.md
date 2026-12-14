# TaskFlow — Task Management Web Application

A beginner-friendly, full-stack Task Management dashboard built with **React (Vite)**, **Node.js**, **Express.js**, and **PostgreSQL**, ready for deployment on **Render**.

## Features

- **Dashboard Summary**: Live counts for Total, Pending, Completed, and Overdue tasks.
- **Add Task**: Create tasks with Title, Description, Due Date, and Priority (`High`, `Medium`, `Low`).
- **View Tasks**: Responsive card layout showing title, description, priority badge, due date, and status.
- **Edit & Delete**: Update any task or delete tasks with confirmation.
- **Status Toggle**: Quickly mark tasks as `Pending` or `Completed`.
- **Filters**: Switch between **All Tasks**, **Pending Tasks**, and **Completed Tasks** from the sidebar or filter bar.
- **Persistent Storage**: All tasks are saved in PostgreSQL and persist across browser refreshes.

## Project Structure

```text
Taskmanagement/
├── backend/
│   ├── db/
│   │   ├── index.js        # PostgreSQL connection pool & auto table initialization
│   │   └── schema.sql      # SQL schema for the tasks table
│   ├── routes/
│   │   └── tasks.js        # REST API endpoints (/api/tasks)
│   ├── .env                # Local environment variables
│   ├── .env.example        # Sample environment variables
│   ├── package.json
│   └── server.js           # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── tasksApi.js # Fetch helpers for communicating with the backend
│   │   ├── components/     # Sidebar, StatsCards, TaskCard, TaskModal, Icons
│   │   ├── utils/
│   │   │   └── taskHelpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── render.yaml             # Render Blueprint configuration
└── README.md
```

## REST API Endpoints

| Method   | Endpoint         | Description              |
| -------- | ---------------- | ------------------------ |
| `GET`    | `/api/tasks`     | Get all tasks            |
| `GET`    | `/api/tasks/:id` | Get a single task by ID  |
| `POST`   | `/api/tasks`     | Create a new task        |
| `PUT`    | `/api/tasks/:id` | Update an existing task  |
| `DELETE` | `/api/tasks/:id` | Delete a task            |
| `GET`    | `/api/health`    | Check API & DB status    |

## Local Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [PostgreSQL](https://www.postgresql.org/) installed and running locally

### 2. Create the Database
Open `psql` or pgAdmin and create a database named `taskflow`:

```sql
CREATE DATABASE taskflow;
```

*(The `tasks` table is created automatically when the backend starts, or you can run `backend/db/schema.sql` manually.)*

### 3. Configure & Start the Backend
```bash
cd backend
npm install
```
Update `backend/.env` with your local PostgreSQL credentials if different from the defaults (`postgres` / `postgres`), then start the server:

```bash
npm run dev
```
The backend will run on `http://localhost:5000`.

### 4. Start the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173` and automatically proxy `/api` requests to `http://localhost:5000`.

## Deploying to Render

You can deploy the entire stack using the included `render.yaml` Blueprint or manually:

1. Push this repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New +** -> **Blueprint** and connect your repository (or create the PostgreSQL database, Web Service for `backend/`, and Static Site for `frontend/` manually).
3. Ensure these environment variables are set:
   - **Backend Web Service** (`rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`):
     - `NODE_ENV=production`
     - `DATABASE_URL` = *(Internal Database URL from your Render PostgreSQL instance)*
     - `FRONTEND_URL` = *(Your deployed Render Static Site URL, e.g. `https://taskflow-frontend.onrender.com`)*
   - **Frontend Static Site** (`rootDir: frontend`, `buildCommand: npm install && npm run build`, `staticPublishPath: dist`):
     - `VITE_API_URL` = *(Your deployed Render Backend URL, e.g. `https://taskflow-backend.onrender.com`)*
