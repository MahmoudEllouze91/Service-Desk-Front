import RequestPage from '../features/requests/pages/RequestPage'
import CreateRequestPage from '../features/requests/pages/CreateRequestPage'
import RequestDetailsPage from '../features/requests/pages/RequestDetailsPage'
import LoginPage from '../features/auth/LoginPage'
import { useAuth } from './AuthContext'
import { usePreferences } from './PreferencesContext'

function AppRouter() {
  const { status, error, refreshSession } = useAuth()
  const { messages } = usePreferences()
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (status === 'loading') {
    return <main className="container py-5">{messages.checkingSession}</main>
  }

  if (status === 'error') {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-primary" onClick={() => void refreshSession()}>
          {messages.tryAgain}
        </button>
      </main>
    )
  }

  if (status === 'anonymous') {
    return <LoginPage />
  }

  if (path === '/' || path === '/requests') {
    return <RequestPage />
  }

  if (path === '/requests/new') {
    return <CreateRequestPage />
  }

  if (path === '/login') {
    return <RequestPage />
  }

  const requestDetailsMatch = path.match(/^\/requests\/([^/]+)$/)
  if (requestDetailsMatch) {
    return (
      <RequestDetailsPage
        requestId={decodeURIComponent(requestDetailsMatch[1])}
      />
    )
  }

  return (
    <main className="container py-5">
      <h1 className="h2">Page not found</h1>
      <a href="/requests">View requests</a>
    </main>
  )
}

export default AppRouter
