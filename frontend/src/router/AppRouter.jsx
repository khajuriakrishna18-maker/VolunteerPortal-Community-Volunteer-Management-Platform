import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from '../pages/Landing'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import OngoingDrives from '../pages/OngoingDrives'
import MyEvents from '../pages/MyEvents'
import MyCreatedDrives from '../pages/MyCreatedDrives'
import CreateDrive from '../pages/CreateDrive'
import VerifyAccount from '../pages/VerifyAccount'
import AdminVerification from '../pages/AdminVerification'
import ProtectedRoute from '../components/ProtectedRoute'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={<OngoingDrives />}
        />
        <Route
          path="/my-events"
          element={
            <ProtectedRoute>
              <MyEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-created-drives"
          element={
            <ProtectedRoute>
              <MyCreatedDrives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-drive"
          element={
            <ProtectedRoute>
              <CreateDrive />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/verify" 
          element={
            <ProtectedRoute>
              <VerifyAccount />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/verification" 
          element={
            <ProtectedRoute>
              <AdminVerification />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  )
}
