import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRoute, PublicRoute } from './guards'
import AdminShell from './layout/AdminShell'
import Login from './pages/Login'
import Students from './pages/Students'

// Routes:
//   /auth/login   staff sign-in (email + password)
//   /students     student statistics + the students table
export default function App() {
  return (
    <Routes>
      <Route
        path="/auth/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        element={
          <AdminRoute>
            <AdminShell />
          </AdminRoute>
        }
      >
        <Route path="/students" element={<Students />} />
      </Route>
      <Route path="*" element={<Navigate to="/students" replace />} />
    </Routes>
  )
}
