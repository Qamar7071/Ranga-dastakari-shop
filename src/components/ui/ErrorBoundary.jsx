import { Component } from 'react'

/** Last line of defence: a crash in one page shows a friendly message instead of a blank site. */
export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Page crashed', error, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow mb-3">Something went wrong</p>
        <h1 className="display text-5xl sm:text-6xl">A stitch slipped</h1>
        <p className="mt-4 max-w-md muted">This page hit an unexpected problem. Reloading usually fixes it. If it keeps happening, please contact us.</p>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-chocolate px-6 py-3 font-semibold text-cream">Reload page</button>
          <a href="/" className="rounded-full border border-chocolate px-6 py-3 font-semibold">Go home</a>
        </div>
      </div>
    )
  }
}
