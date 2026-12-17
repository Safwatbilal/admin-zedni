import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRoute, PublicRoute } from './guards'
import AdminShell from './layout/AdminShell'
import AdEdit from './pages/AdEdit'
import CodeNew from './pages/CodeNew'
import Codes from './pages/Codes'
import Ads from './pages/Ads'
import DiscountEdit from './pages/DiscountEdit'
import Discounts from './pages/Discounts'
import ExamDates from './pages/ExamDates'
import Login from './pages/Login'
import Prices from './pages/Prices'
import Students from './pages/Students'

// Routes:
//   /auth/login   staff sign-in (email + password)
//   /students     student statistics + the students table
//   /ads          home-screen ads (list), /ads/new and /ads/:id the editor
//   /codes        codes sold (list, cancel), /codes/new sells subjects to a phone number
//   /prices       subject prices per grade
//   /discounts    discounts on those prices, /discounts/new and /discounts/:id the editor
//   /exam-dates   the exam countdown date per grade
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
        <Route path="/codes" element={<Codes />} />
        <Route path="/codes/new" element={<CodeNew />} />
        <Route path="/ads" element={<Ads />} />
        <Route path="/ads/new" element={<AdEdit />} />
        <Route path="/ads/:id" element={<AdEdit />} />
        <Route path="/prices" element={<Prices />} />
        <Route path="/discounts" element={<Discounts />} />
        <Route path="/discounts/new" element={<DiscountEdit />} />
        <Route path="/discounts/:id" element={<DiscountEdit />} />
        <Route path="/exam-dates" element={<ExamDates />} />
      </Route>
      <Route path="*" element={<Navigate to="/students" replace />} />
    </Routes>
  )
}
