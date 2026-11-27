import { usePreferences } from '../app/PreferencesContext'
import { useAuth } from '../app/AuthContext'
import { useState } from 'react'

function AppHeader() {
  const { language, messages, setLanguage, theme, toggleTheme } =
    usePreferences()
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState<string | null>(null)

  async function handleLogout() {
    setLogoutError(null)
    try {
      await logout()
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : messages.logoutFailed,
      )
    }
  }

  return (
    <header className="app-header">
      <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3 app-header__content">
        <a className="app-header__title text-decoration-none" href="/requests">
          {messages.serviceDesk}
        </a>
        <div className="d-flex align-items-center gap-2">
          {user && (
            <span className="small text-body-secondary d-none d-md-inline">
              {user.email}
            </span>
          )}
          <button
            type="button"
            className={`btn ${theme === 'light' ? 'btn-dark' : 'btn-light'}`}
            onClick={toggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={messages.toggleTheme}
          >
            {theme === 'light' ? messages.darkMode : messages.lightMode}
          </button>
          <div
            className="btn-group"
            role="group"
            aria-label={messages.languageLabel}
          >
            <button
              type="button"
              className={`btn ${language === 'en' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              aria-label={messages.englishLanguage}
            >
              EN
            </button>
            <button
              type="button"
              className={`btn ${language === 'fr' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setLanguage('fr')}
              aria-pressed={language === 'fr'}
              aria-label={messages.frenchLanguage}
            >
              FR
            </button>
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void handleLogout()}
          >
            {messages.signOut}
          </button>
        </div>
        {logoutError && (
          <div className="w-100 alert alert-danger mb-0" role="alert">
            {logoutError}
          </div>
        )}
      </div>
    </header>
  )
}

export default AppHeader
