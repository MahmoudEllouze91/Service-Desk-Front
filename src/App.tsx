import AppRouter from './app/router'
import AppHeader from './components/AppHeader'
import { PreferencesProvider } from './app/PreferencesContext'
import { AuthProvider, useAuth } from './app/AuthContext'

function AppShell() {
  const { status } = useAuth()

  return (
    <>
      {status === 'authenticated' && <AppHeader />}
      <AppRouter />
    </>
  )
}

function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </PreferencesProvider>
  )
}

export default App
