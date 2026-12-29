import { Component, Suspense } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { ToastLayer } from './context/ToastLayer'
import { AuthProvider } from './context/AuthContext'
import Routes from './routes/Routes'
import { ErrorState, LoadingSkeleton } from './components/common/UI'
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <ErrorState /> : this.props.children
  }
}
export default function App() {
  return (
    <Boundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastLayer>
            <Suspense fallback={<LoadingSkeleton />}>
              <Routes />
            </Suspense>
          </ToastLayer>
        </AuthProvider>
      </BrowserRouter>
    </Boundary>
  )
}
