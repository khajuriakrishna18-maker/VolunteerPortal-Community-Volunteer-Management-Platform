# VolunteerPortal 🌱

**Community-Powered Volunteer Management Platform**

VolunteerPortal is a modern web application designed to connect communities through volunteer drives. It enables organizers to create and manage volunteer events while making it easy for volunteers to discover and participate in meaningful community initiatives.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.x-blue)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

### For Volunteers
- 🔍 **Discover Drives** - Browse ongoing and upcoming volunteer events in your area
- 📝 **Easy Registration** - Sign up and join drives with just a few clicks
- 📊 **Track Impact** - Monitor your volunteer hours and contributions
- 🤝 **Community Connections** - Meet like-minded volunteers and build relationships
- 🔐 **Secure Authentication** - JWT-based authentication with refresh tokens
- 👁️ **Password Visibility Toggle** - Enhanced login experience

### For Organizers
- ➕ **Create Drives** - Easy-to-use interface for creating volunteer events
- 👥 **Manage Participants** - Track registrations and coordinate volunteers
- 📍 **Location-Based Events** - Organize drives by location
- 📅 **Event Scheduling** - Plan and schedule future volunteer activities

### General Features
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- 🎨 **Modern UI/UX** - Clean, intuitive interface with smooth animations
- 🔒 **Data Security** - Secure password hashing and token-based auth
- ⚡ **Fast Performance** - Optimized for speed and efficiency

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool and dev server
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **dotenv** - Environment variable management
- **cors** - Cross-Origin Resource Sharing
- **cookie-parser** - Cookie parsing middleware

---

## 📁 Project Structure

```
Volunteer-Application/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   └── Navbar.jsx
│   │   ├── contexts/        # React context providers
│   │   │   └── AuthContext.jsx
│   │   ├── pages/           # Page components
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Static assets
│   └── package.json
│
├── backend/                  # Express backend API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── middlewares/     # Custom middleware
│   │   ├── db/              # Database connection
│   │   ├── utils/           # Utility functions
│   │   ├── app.js           # Express app setup
│   │   └── index.js         # Server entry point
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

---
## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18.0.0 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/samarthFTR/Volunteer-Application.git
   cd Volunteer-Application
   ```

2. **Install root dependencies** (if any)
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

4. **Install backend dependencies**
   ```bash
   cd ../backend
   npm install
   ```

### Environment Variables

#### Backend Environment Variables
Create a `.env` file in the `backend/` directory with the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/volunteer

# Server Configuration
PORT=5100

# JWT Secrets (Generate secure random strings)
ACCESS_TOKEN_SECRET=your_access_token_secret_here
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here

# Token Expiry
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_EXPIRY=30d

# Email Configuration (for future features)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_specific_password
```

#### Frontend Environment Variables
Create a `.env` file in the `frontend/` directory:

```env
# API URL
VITE_API_URL=http://localhost:5100
```

### Running the Application

#### Development Mode

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5100`

2. **Start the frontend development server** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

3. **Access the application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5100`

#### Production Build

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start the backend in production mode**
   ```bash
   cd backend
   npm start
   ```

---

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/v1/users/register
Content-Type: application/json

{
  "fullname": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "securePassword123"
}
```

#### Login User
```http
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Logout User
```http
POST /api/v1/users/logout
Authorization: Bearer <access_token>
```

#### Refresh Access Token
```http
POST /api/v1/users/refresh-token
Cookie: refreshToken=<refresh_token>
```

### User Endpoints

#### Get Current User
```http
GET /api/v1/users/current-user
Authorization: Bearer <access_token>
```

### Drive Endpoints

#### Get All Drives
```http
GET /api/v1/drives
```

#### Create Drive
```http
POST /api/v1/drives
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Village Pond Clean-up",
  "description": "Clean and revitalize our village pond",
  "location": "Rampur Panchayat",
  "date": "2025-12-05",
  "maxParticipants": 50
}
```

---

## 🔐 Security Features

- **Password Hashing** - bcrypt with salt rounds
- **JWT Authentication** - Secure token-based authentication
- **HTTP-only Cookies** - Secure refresh token storage
- **CORS Configuration** - Controlled cross-origin requests
- **Input Validation** - Server-side validation for all inputs
- **Phone Number Validation** - Indian phone number format (10 digits, starts with 6-9)

---

## 🎨 UI/UX Highlights

- **Responsive Design** - Mobile-first approach
- **Modern Aesthetics** - Emerald/teal color scheme
- **Smooth Animations** - Transition effects and hover states
- **Accessibility** - ARIA labels and semantic HTML
- **Loading States** - User feedback during async operations
- **Error Handling** - Clear error messages and validation feedback

---

## 📝 Available Scripts

### Frontend Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend Scripts
```bash
npm run dev          # Start with nodemon (auto-reload)
npm start            # Start production server
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **samarthFTR** - [GitHub Profile](https://github.com/samarthFTR)

---

## 🙏 Acknowledgments

- Thanks to the open-source community for the amazing tools and libraries
- Inspired by community-driven volunteer initiatives
- Built with ❤️ for making communities better

---

## 📞 Support

For support, email your-email@example.com or open an issue in the repository.

---

## 🗺️ Roadmap

- [ ] Email notifications for event reminders
- [ ] Advanced search and filtering for drives
- [ ] User profiles with volunteer history
- [ ] Rating and review system
- [ ] Admin dashboard for platform management
- [ ] Mobile app (React Native)
- [ ] Integration with calendar apps
- [ ] Social media sharing

---

**Made with ❤️ by the VolunteerPortal Team**
