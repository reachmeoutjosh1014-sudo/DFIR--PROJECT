# DFIR Automation Platform

A complete full-stack DFIR (Digital Forensics and Incident Response) simulation platform built with:

- React + Hooks
- Tailwind CSS
- Node.js + Express
- MongoDB + Mongoose

## Folder Structure

```text
client/
  src/
    components/
    hooks/
    pages/
    api.js
    App.jsx
    index.css
    main.jsx
  .env.example
  index.html
  package.json
  postcss.config.js
  tailwind.config.js
  vite.config.js
server/
  src/
    config/
    controllers/
    models/
    routes/
    seed/
    services/
    app.js
    server.js
  .env.example
  package.json
README.md
```

## Features

- Simulate an attack from the dashboard
- Auto-run DFIR workflow steps in the backend
- Persist incidents, logs, system state, and forensic labs in MongoDB
- View incident timeline
- Filter logs by incident, response, and system types
- Review forensic environments and snapshots
- Loading states and success/error messages

## Backend APIs

- `POST /api/simulate-attack`
- `POST /api/respond`
- `GET /api/status`
- `GET /api/logs`
- `GET /api/incidents`
- `GET /api/forensics`

## Environment Files

### Server `.env`

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dfir-platform
CLIENT_URL=http://localhost:5173
```

### Client `.env`

Create `client/.env` from `client/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Setup Instructions

### 1. Install prerequisites

- Install Node.js 18+ with npm
- Install MongoDB locally, or update `MONGODB_URI` to a MongoDB Atlas connection string
- If `MONGODB_URI` is omitted, the backend will start an embedded in-memory MongoDB automatically

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Run MongoDB

If using local MongoDB, make sure the database server is running on:

```text
mongodb://127.0.0.1:27017
```

If you do not want to install MongoDB locally, leave `MONGODB_URI` unset in `server/.env` and the app will use an embedded in-memory MongoDB instance for demo/testing.

### 5. Start the backend

```bash
cd server
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 6. Start the frontend

```bash
cd client
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Functional Flow

1. Click `Simulate Attack`
2. Frontend sends `POST /api/simulate-attack`
3. Backend creates an incident and log record
4. Backend automatically runs the DFIR workflow:
   - Isolate system
   - Create snapshot
   - Collect logs
   - Create forensic environment
5. Frontend polls the backend every 3 seconds and updates:
   - Dashboard status
   - Incident timeline
   - Logs table
   - Forensics page

## Sample Data

On backend startup, the app seeds:

- A safe default system state
- Two initial system logs
- One resolved sample incident
- One sample forensic environment

This gives the UI meaningful demo data before the first simulated attack.

## Notes

- The workflow uses real backend logic and database writes, not static frontend mocks.
- Real-time updates are implemented with polling so the UI refreshes automatically while the workflow runs.
- Every dashboard button is connected to backend APIs.

## Verification Status

I created the full project structure and code in this workspace, but I could not run `npm install`, `node`, or `npm` here because those tools are not installed in the current environment. Once Node.js and MongoDB are available locally, the app should be ready to install and run using the commands above.
