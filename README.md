# VolunteerPortal 🌱

**Community-Powered Volunteer Management Platform**

VolunteerPortal connects communities through volunteer drives. Organizers create
and manage volunteer events, while volunteers discover drives, join them, track
their participation, and get verified to build trust in the community.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![React](https://img.shields.io/badge/react-19-blue)
![Express](https://img.shields.io/badge/express-5-lightgrey)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [API Reference](#-api-reference)
- [Available Scripts](#-available-scripts)
- [Deployment](#-deployment)
- [Documentation](#-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- 🔍 **Discover drives** — browse active and searchable volunteer events.
- 📝 **Join & leave drives** — one-click participation with personal tracking.
- ➕ **Create & manage drives** — organizers create, update, and delete events.
- 📊 **My events** — view active drives, history, and drives you created.
- 🆔 **Identity verification** — users submit an ID proof + selfie (stored on
  Cloudinary); admins review, approve, or reject submissions.
- 🛡️ **Role-based access** — `user` and `admin` roles with protected routes.
- 🔐 **JWT auth** — access/refresh tokens with HTTP-only cookies and bcrypt
  password hashing.
- 📧 **Email/OTP service** — nodemailer-based email verification (OTP routes are
  scaffolded and currently disabled, see [API Reference](#-api-reference)).
- 📱 **Responsive UI** — Tailwind CSS, mobile-first design.

---

## 🛠️ Tech Stack

### Frontend (`/frontend`)
- **React 19** + **React Router 7**
- **Vite 7** build tool / dev server
- **Tailwind CSS**
- Native `fetch` API client (`src/services/api.js`)

### Backend (`/backend`)
- **Node.js** + **Express 5**
- **MongoDB** with **Mongoose**
- **JWT** (`jsonwebtoken`) authentication, **bcrypt** password hashing
- **cookie-parser**, **cors**, **dotenv**
- **multer** (file uploads) + **Cloudinary** (media storage)
- **nodemailer** (email/OTP)

---

## 📁 Project Structure

```
Volunteer-Application/
├── backend/                     # Express + MongoDB REST API
│   ├── api/
│   │   └── index.js             # Vercel serverless entry
│   ├── public/temp/             # Temp upload dir (cleared after Cloudinary upload)
│   ├── src/
│   │   ├── controllers/         # user, drive, verification, otp controllers
│   │   ├── db/                  # DB.connect.js
│   │   ├── middlewares/         # auth, roleChecks, multer, verifyEmail
│   │   ├── models/              # user, drive, OTP models
│   │   ├── routes/              # user, drive, verification, otp routes
│   │   ├── services/            # emailService.js
│   │   ├── utils/               # ApiError, ApiResponce, asyncHandler, cloudinary
│   │   ├── app.js               # Express app + route mounting
│   │   ├── constants.js
│   │   └── index.js             # Server entry point
│   ├── vercel.json
│   └── package.json
│
├── frontend/                    # React (Vite) single-page app
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/          # Navbar, Sidebar, DriveCard, modals, layouts, ...
│   │   ├── contexts/            # AuthContext, ThemeContext
│   │   ├── pages/               # Landing, Login, Register, Dashboard, drives, admin
│   │   ├── router/              # AppRouter.jsx
│   │   ├── services/            # api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── package.json
│
├── docs/                        # Project documentation
│   └── connection-setup.md
├── .gitignore
├── LICENSE
├── package.json                 # Monorepo orchestrator scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm**
- **MongoDB** (local instance or MongoDB Atlas)
- **Cloudinary** account (for verification image uploads)
- A **Gmail** account with an app password (for email features), optional

### Installation

```bash
# Clone
git clone https://github.com/khajuriakrishna18-maker/VolunteerPortal-Community-Volunteer-Management-Platform.git
cd VolunteerPortal-Community-Volunteer-Management-Platform

# Install backend + frontend dependencies (run from repo root)
npm run install:all
```

> `install:all` installs root, `backend/`, and `frontend/` dependencies in turn.
> You can also install each package manually with `npm install` inside `backend/`
> and `frontend/`.

### Environment Variables

Copy the example files and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Backend (`backend/.env`):**

| Variable               | Description                                              |
| ---------------------- | -------------------------------------------------------- |
| `PORT`                 | Server port (default `5100`)                             |
| `NODE_ENV`             | `development` to include error stack traces in responses |
| `MONGODB_URI`          | MongoDB connection string (DB name `volunteer` if absent)|
| `ACCESS_TOKEN_SECRET`  | Secret for signing access tokens                         |
| `REFRESH_TOKEN_SECRET` | Secret for signing refresh tokens                        |
| `ACCESS_TOKEN_EXPIRY`  | Access token lifetime (default `15m`)                    |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime (default `7d`)                    |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary cloud name                                    |
| `CLOUDINARY_API_KEY`   | Cloudinary API key                                       |
| `CLOUDINARY_API_SECRET`| Cloudinary API secret                                    |
| `EMAIL_USER`           | Sender email address (Gmail)                             |
| `EMAIL_PASSWORD`       | Gmail app-specific password                              |

**Frontend (`frontend/.env`):**

| Variable       | Description                                          |
| -------------- | ---------------------------------------------------- |
| `VITE_API_URL` | Backend API base URL, including the `/api/v1` path   |

### Running the App

From the repo root, in two terminals:

```bash
npm run dev:backend     # http://localhost:5100
npm run dev:frontend    # http://localhost:5173
```

The frontend proxies API calls to `VITE_API_URL`. See
[`docs/connection-setup.md`](docs/connection-setup.md) for troubleshooting.

---

## 📚 API Reference

Base URL: `http://localhost:5100/api/v1`

Authenticated routes require a valid access token (sent automatically via the
HTTP-only cookie). Admin routes additionally require the `admin` role.

### Health

```http
GET /            ->  { "status": "ok", "message": "Volunteer API" }
```

### Users — `/users`

| Method | Endpoint           | Auth | Description                  |
| ------ | ------------------ | ---- | ---------------------------- |
| POST   | `/register`        | —    | Register a new user          |
| POST   | `/login`           | —    | Log in, sets auth cookies    |
| POST   | `/logout`          | ✅   | Log out                      |
| POST   | `/change-password` | ✅   | Change the current password  |

```http
POST /api/v1/users/register
Content-Type: application/json

{
  "fullname": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "9876543210",
  "password": "securePassword123"
}
```

> Phone numbers are validated as 10 digits starting with 6–9.

### Drives — `/drives`

| Method | Endpoint              | Auth | Description                     |
| ------ | --------------------- | ---- | ------------------------------- |
| GET    | `/all`                | —    | List all drives                 |
| GET    | `/active`             | —    | List active drives              |
| GET    | `/search?location=`   | —    | Search active drives by location|
| GET    | `/:driveId`           | ✅   | Get a drive by ID               |
| POST   | `/create`             | ✅   | Create a drive                  |
| PATCH  | `/:driveId/update`    | ✅   | Update a drive                  |
| DELETE | `/:driveId/delete`    | ✅   | Delete a drive                  |
| POST   | `/:driveId/join`      | ✅   | Join a drive                    |
| POST   | `/:driveId/leave`     | ✅   | Leave a drive                   |
| GET    | `/my/active`          | ✅   | Current user's active drives    |
| GET    | `/my/history`         | ✅   | Current user's drive history    |
| GET    | `/my/created`         | ✅   | Drives created by current user  |
| GET    | `/my/count`           | ✅   | Count of drives joined          |

### Verification — `/verify`

| Method | Endpoint        | Auth        | Description                                   |
| ------ | --------------- | ----------- | --------------------------------------------- |
| POST   | `/submit`       | ✅          | Submit verification (`idProof` + `selfie` files) |
| GET    | `/unverified`   | ✅ (admin)  | List users pending verification               |
| POST   | `/verify`       | ✅ (admin)  | Approve users (`{ userIds: [...] }`)          |
| POST   | `/reject`       | ✅ (admin)  | Reject users (`{ userIds: [...] }`)           |

`/submit` is a `multipart/form-data` request with `idProof` and `selfie` files;
uploads are stored temporarily, pushed to Cloudinary, and the temp file removed.

> **OTP routes** (`/api/v1/otp/*`) exist in the codebase but are currently
> commented out in `app.js` and not mounted.

---

## 📝 Available Scripts

Run from the repo root:

| Command               | Description                                  |
| --------------------- | -------------------------------------------- |
| `npm run install:all` | Install root, backend, and frontend deps     |
| `npm run dev:backend` | Start the backend with nodemon               |
| `npm run dev:frontend`| Start the Vite dev server                    |
| `npm run build`       | Build the frontend for production            |
| `npm run start`       | Start the backend in production mode         |
| `npm run lint`        | Lint the frontend                            |

Each package also exposes its own scripts — see
[`backend/package.json`](backend/package.json) and
[`frontend/README.md`](frontend/README.md).

---

## 🌐 Deployment

Both apps include a `vercel.json`:

- **Backend** runs as a Vercel serverless function via `backend/api/index.js`
  (all routes rewritten to `/api`).
- **Frontend** is a static SPA with a catch-all rewrite to `index.html`.

Set the backend environment variables in your hosting provider, and point the
frontend's `VITE_API_URL` at the deployed backend URL before building.

---

## 📖 Documentation

- [Frontend ↔ Backend connection setup & troubleshooting](docs/connection-setup.md)
- [Frontend README](frontend/README.md)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
