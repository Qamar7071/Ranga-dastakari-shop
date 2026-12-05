import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/config'
import { subscribeUserProfile } from '../services/userService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [profile, setProfile] = useState(null)
  const [profileLoaded, setProfileLoaded] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        setUser(u)
        if (!u) {
          setIsAdmin(false)
          setProfile(null)
          setProfileLoaded(true)
          setLoading(false)
          return
        }
        try {
          const token = await u.getIdTokenResult()
          setIsAdmin(token.claims.admin === true)
        } catch {
          setIsAdmin(false)
        }
        setLoading(false)
      }),
    [],
  )

  useEffect(() => {
    if (!user) return undefined
    setProfileLoaded(false)
    return subscribeUserProfile(
      user.uid,
      (p) => {
        setProfile(p)
        setProfileLoaded(true)
      },
      () => setProfileLoaded(true),
    )
  }, [user])

  const refreshClaims = useCallback(async () => {
    if (!auth.currentUser) return false
    const token = await auth.currentUser.getIdTokenResult(true)
    const admin = token.claims.admin === true
    setIsAdmin(admin)
    return admin
  }, [])

  const value = useMemo(
    () => ({
      user,
      profile,
      profileLoaded,
      isAdmin,
      loading,
      refreshClaims,
      displayName: profile?.name || user?.displayName || user?.email?.split('@')[0] || '',
    }),
    [user, profile, profileLoaded, isAdmin, loading, refreshClaims],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
