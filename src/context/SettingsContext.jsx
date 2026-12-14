import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { subscribeSettings } from '../services/settingsService'
import { DEFAULT_SETTINGS } from '../utils/constants'

const SettingsContext = createContext(null)

function merge(defaults, stored) {
  if (!stored) return defaults
  const out = { ...defaults }
  for (const [k, v] of Object.entries(stored)) {
    if (k === 'updatedAt') continue
    if (v && typeof v === 'object' && !Array.isArray(v) && defaults[k] && typeof defaults[k] === 'object' && !Array.isArray(defaults[k])) {
      out[k] = { ...defaults[k], ...v }
    } else if (v !== undefined && v !== null) {
      out[k] = v
    }
  }
  return out
}

export function SettingsProvider({ children }) {
  const [stored, setStored] = useState({})
  const [loaded, setLoaded] = useState({})

  useEffect(
    () =>
      subscribeSettings(
        (name, data) => {
          setStored((s) => ({ ...s, [name]: data }))
          setLoaded((l) => ({ ...l, [name]: true }))
        },
        (err) => console.error('Settings could not be loaded', err),
      ),
    [],
  )

  const value = useMemo(() => {
    const store = merge(DEFAULT_SETTINGS.store, stored.store)
    // Material surcharges are a full map chosen by the owner: do not merge with defaults once saved.
    const pricing = stored.pricing
      ? { ...merge(DEFAULT_SETTINGS.pricing, stored.pricing), materialSurcharge: stored.pricing.materialSurcharge || {} }
      : DEFAULT_SETTINGS.pricing
    const catalog = merge(DEFAULT_SETTINGS.catalog, stored.catalog)
    const payments = merge(DEFAULT_SETTINGS.payments, stored.payments)
    return {
      store,
      pricing,
      catalog,
      payments,
      occasions: catalog.occasions?.length ? catalog.occasions : DEFAULT_SETTINGS.catalog.occasions,
      loading: !(loaded.store && loaded.pricing && loaded.catalog),
      raw: stored,
    }
  }, [stored, loaded])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
