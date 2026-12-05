import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { UtilityBar } from './UtilityBar'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { Preloader } from './Preloader'
import { PageTransition } from './PageTransition'
import { CursorFollower } from './CursorFollower'
import { PageLoader } from '../common/Feedback'
import { useLenis } from '../../hooks/useLenis'

export default function PublicLayout() {
  useLenis(true)
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
        Skip to content
      </a>
      <Preloader />
      <UtilityBar />
      <Navbar />
      <main id="main" className="flex-1">
        <PageTransition>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </PageTransition>
      </main>
      <Footer />
      <CursorFollower />
    </div>
  )
}
