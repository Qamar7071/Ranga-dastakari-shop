import { useEffect, useState } from 'react'
import { subscribeMyOrders, subscribeOrder, subscribeAllOrders } from '../services/orderService'
import { useAuth } from '../context/AuthContext'
import { friendlyFirebaseError } from '../utils/validation'

export function useMyOrders() {
  const { user } = useAuth()
  const [state, setState] = useState({ orders: [], loading: true, error: null })
  useEffect(() => {
    if (!user) return undefined
    return subscribeMyOrders(
      user.uid,
      (orders) => setState({ orders, loading: false, error: null }),
      (err) => setState({ orders: [], loading: false, error: friendlyFirebaseError(err) }),
    )
  }, [user])
  return state
}

export function useOrder(id) {
  const [state, setState] = useState({ order: null, loading: true, error: null })
  useEffect(() => {
    if (!id) return undefined
    setState((s) => ({ ...s, loading: true }))
    return subscribeOrder(
      id,
      (order) => setState({ order, loading: false, error: null }),
      (err) => setState({ order: null, loading: false, error: friendlyFirebaseError(err) }),
    )
  }, [id])
  return state
}

export function useAllOrders() {
  const [state, setState] = useState({ orders: [], loading: true, error: null })
  useEffect(
    () =>
      subscribeAllOrders(
        (orders) => setState({ orders, loading: false, error: null }),
        (err) => setState({ orders: [], loading: false, error: friendlyFirebaseError(err) }),
      ),
    [],
  )
  return state
}
