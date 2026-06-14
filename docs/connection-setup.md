# Frontend ↔ Backend Connection Setup

This guide explains how the React frontend connects to the Express backend during
local development, and how to troubleshoot connection problems.

## Configuration

### Frontend

`frontend/.env`:

```env
VITE_API_URL=http://localhost:5100/api/v1
```

The API client lives in `frontend/src/services/api.js`. It:

- Reads the base URL from `VITE_API_URL`.
- Falls back to `http://localhost:5100/api/v1` when the variable is not set.
- Sends `credentials: 'include'` so the HTTP-only auth cookies are passed along.

### Backend

- **Port:** `5100` (set via `PORT` in `backend/.env`).
- **CORS:** Reflects the request origin (`origin: true`) and allows credentials,
  so cookies work across the dev origins. `Content-Type` and `Authorization`
  headers are permitted.

## Verification steps

1. **Start the backend**

   ```bash
   cd backend
   npm run dev
   ```

   You should see: `Server is running at port: 5100`.

2. **Start the frontend** (in a second terminal)

   ```bash
   cd frontend
   npm run dev
   ```

3. **Confirm the base URL** — open the browser DevTools console and look for
   `API Base URL: http://localhost:5100/api/v1`.

4. **Test the API** — open `http://localhost:5100/`. You should see
   `{"status":"ok","message":"Volunteer API"}`.

## Troubleshooting

### "Failed to connect to server"

- **Backend not running** — confirm the `Server is running at port: 5100` log.
- **Port mismatch** — `PORT` in `backend/.env` must match `VITE_API_URL` in
  `frontend/.env`. Restart the Vite dev server after editing `.env`.
- **CORS errors** — the backend reflects all origins in development; check the
  console for the specific blocked request.
- **Env var not loading** — Vite only exposes variables prefixed with `VITE_`,
  and only reads them at dev-server startup. Restart after any change.

### Port conflicts

If `5100` is already in use:

1. Change `PORT` in `backend/.env` (e.g. `5101`).
2. Update `VITE_API_URL` in `frontend/.env` to match.
3. Restart both servers.

## Production

Set `VITE_API_URL` to your deployed backend URL (including the `/api/v1` path)
before building the frontend. Both apps include a `vercel.json` for deployment
on Vercel — the backend runs as a serverless function via `backend/api/index.js`.
