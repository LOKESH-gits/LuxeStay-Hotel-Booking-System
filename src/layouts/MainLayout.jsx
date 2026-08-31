import { Outlet } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import MobileBottomNav from '../components/layout/MobileBottomNav'

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory-300 text-ink-800 dark:bg-ink-900 dark:text-ivory-200">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  )
}
