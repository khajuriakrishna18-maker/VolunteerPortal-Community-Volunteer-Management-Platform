# Frontend-Backend Connection Setup

## ✅ Configuration Complete

The frontend is now configured to connect to the backend server.

### Frontend Configuration

**File:** `frontend/.env`
```
VITE_API_URL=http://localhost:5100/api/v1
```

**API Service:** `frontend/src/services/api.js`
- Uses `VITE_API_URL` from environment variables
- Falls back to `http://localhost:8000/api/v1` if not set
- Includes credentials for cookie-based authentication

### Backend Configuration

**Port:** `5100` (as set in `backend/.env`)

**CORS:** Configured to allow all origins in development
- Allows credentials (cookies)
- Supports all HTTP methods
- Allows Content-Type and Authorization headers

## 🔍 Verification Steps

1. **Start Backend Server:**
   ```bash
   cd backend
   npm start
   # or
   npm run dev
   ```
   Should see: `Server is running at port: 5100`

2. **Start Frontend Server:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Check Browser Console:**
   - Open DevTools (F12)
   - Look for: `API Base URL: http://localhost:5100/api/v1`
   - This confirms the frontend is using the correct backend URL

4. **Test Connection:**
   - Open: http://localhost:5100/
   - Should see: `{"status":"ok","message":"Volunteer API"}`
   - Try logging in or registering from the frontend

## 🐛 Troubleshooting

### "Failed to connect to server" Error

1. **Backend not running:**
   - Make sure backend server is started
   - Check terminal for: `Server is running at port: 5100`

2. **Wrong port:**
   - Verify backend `.env` has `PORT=5100`
   - Verify frontend `.env` has `VITE_API_URL=http://localhost:5100/api/v1`
   - **Important:** Restart frontend dev server after changing `.env`

3. **CORS issues:**
   - Backend CORS is set to allow all origins (`origin: true`)
   - If issues persist, check browser console for CORS errors

4. **Environment variable not loading:**
   - Vite requires variables to be prefixed with `VITE_`
   - Restart the frontend dev server after changing `.env`
   - Clear browser cache if needed

### Port Conflicts

If port 5100 is already in use:
1. Change `PORT` in `backend/.env` to a different port (e.g., 5101)
2. Update `VITE_API_URL` in `frontend/.env` to match
3. Restart both servers

## 📝 Notes

- **Vite Environment Variables:** Must be prefixed with `VITE_` to be accessible in the frontend
- **Hot Reload:** Changes to `.env` require restarting the dev server
- **Production:** Update `VITE_API_URL` to your production backend URL when deploying

