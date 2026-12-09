import { MotionConfig } from 'motion/react'
import { isFirebaseConfigured } from './firebase/config'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import { CatalogProvider } from './context/CatalogContext'
import { BagProvider } from './context/BagContext'
import { WishlistProvider } from './context/WishlistContext'
import AppRoutes from './routes/AppRoutes'
import SetupRequired from './pages/NotFound/SetupRequired'
import { ErrorBoundary } from './components/ui/ErrorBoundary'

export default function App() {
  if (!isFirebaseConfigured) return <SetupRequired />
  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      <AuthProvider>
        <SettingsProvider>
          <CatalogProvider>
            <BagProvider>
              <WishlistProvider>
                <ErrorBoundary>
                  <AppRoutes />
                </ErrorBoundary>
              </WishlistProvider>
            </BagProvider>
          </CatalogProvider>
        </SettingsProvider>
      </AuthProvider>
    </ToastProvider>
    </MotionConfig>
  )
}
