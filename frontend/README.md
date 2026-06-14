# VolunteerPortal — Frontend

The React single-page application for VolunteerPortal, built with Vite and
Tailwind CSS. It talks to the [backend API](../backend) over REST and uses
HTTP-only cookies for authentication.

## Tech

- **React 19** with **React Router 7**
- **Vite 7** dev server / build tool
- **Tailwind CSS** for styling
- Native `fetch`-based API client (`src/services/api.js`)

## Getting started

```bash
npm install
cp .env.example .env   # then edit VITE_API_URL if needed
npm run dev
```

The dev server runs on `http://localhost:5173` and expects the backend on
`http://localhost:5100`. See [`../docs/connection-setup.md`](../docs/connection-setup.md)
for connection details and troubleshooting.

## Scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the Vite dev server (HMR)   |
| `npm run build`   | Build for production into `dist/` |
| `npm run preview` | Preview the production build      |
| `npm run lint`    | Run ESLint                        |

## Environment variables

| Variable       | Description                                       |
| -------------- | ------------------------------------------------- |
| `VITE_API_URL` | Backend API base URL, including the `/api/v1` path |

## Structure

```
src/
├── components/   # Reusable UI (Navbar, Sidebar, DriveCard, modals, ...)
├── contexts/     # AuthContext, ThemeContext
├── pages/        # Route-level screens (Landing, Login, Dashboard, ...)
├── router/       # AppRouter with route definitions
├── services/     # api.js — REST client (auth, drives, verification)
├── assets/       # Images and static assets
├── App.jsx       # App shell
└── main.jsx      # Entry point
```
