import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('Afterglow UI error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError)
      return (
        <main className="error-page">
          <span className="eyebrow">A LITTLE INTERRUPTION</span>
          <h1>That moment slipped away.</h1>
          <p>The booth hit an unexpected error. Reload to start a fresh session.</p>
          <button className="button-primary" onClick={() => window.location.reload()}>
            <RotateCcw size={16} />
            Reload Afterglow
          </button>
        </main>
      )
    return this.props.children
  }
}
