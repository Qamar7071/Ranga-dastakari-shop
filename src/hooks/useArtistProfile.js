import { useEffect, useState } from 'react'
import { subscribeArtistProfile } from '../services/artistService'

/** Live artist profile for a seller. profile is null when none exists yet. */
export function useArtistProfile(uid) {
  const [state, setState] = useState({ profile: null, loading: Boolean(uid), error: null })
  useEffect(() => {
    if (!uid) return undefined
    setState((s) => ({ ...s, loading: true }))
    return subscribeArtistProfile(
      uid,
      (profile) => setState({ profile, loading: false, error: null }),
      (err) => setState({ profile: null, loading: false, error: err.message || 'Could not load your shop profile.' }),
    )
  }, [uid])
  return state
}
