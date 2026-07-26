import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from '@/routes/Login'
import ForgotPassword from '@/routes/ForgotPassword'
import UpdatePassword from '@/routes/UpdatePassword'
import { AppShell } from '@/components/app-shell'
import NowShowing from '@/routes/NowShowing'
import MovieDetail from '@/routes/MovieDetail'
import SeatSelection from '@/routes/SeatSelection'
import Checkout from '@/routes/Checkout'
import Confirmation from '@/routes/Confirmation'
import MyBookings from '@/routes/MyBookings'
import AutomationData from '@/routes/AutomationData'
import NotFound from '@/routes/NotFound'

// BrowserRouter (clean URLs, no #). The mount path is never hardcoded here — the engine
// bakes it in as Vite's `base` (VITE_APP_BASE, see vite.config.ts) and the app reads it
// back as BASE_URL, so one value covers every slot it serves. A deploy build bakes '/'
// (the app's domain root → basename normalizes to undefined = root); a preview slot bakes
// its /agent-api/… path. The trailing slash goes because react-router rejects '/a/b'
// against basename '/a/b/'.
const APP_BASE = import.meta.env.BASE_URL
const basename = (APP_BASE.startsWith('/') ? APP_BASE.replace(/\/+$/, '') : '') || undefined

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route path="/" element={<AppShell><NowShowing /></AppShell>} />
        <Route path="/movies/:movieId" element={<AppShell><MovieDetail /></AppShell>} />
        <Route path="/book/:showtimeId" element={<AppShell><SeatSelection /></AppShell>} />
        <Route path="/checkout" element={<AppShell><Checkout /></AppShell>} />
        <Route path="/ticket/:bookingRef" element={<AppShell><Confirmation /></AppShell>} />
        <Route path="/bookings" element={<AppShell><MyBookings /></AppShell>} />
        <Route path="/automation" element={<AppShell><AutomationData /></AppShell>} />
        <Route path="*" element={<AppShell><NotFound /></AppShell>} />
      </Routes>
    </BrowserRouter>
  )
}
