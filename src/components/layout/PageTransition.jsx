import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { scrollToTop } from '../../utils/scroll'

/** On every route change: back to the top, and the new page fades in gently. */
export function PageTransition({ children }) {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 150)
    else scrollToTop(true)
  }, [pathname, hash])

  return (
    <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  )
}
