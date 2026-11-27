import { useState } from 'react'
import type { FormEvent } from 'react'
import { usePreferences } from '../../app/PreferencesContext'
import { useAuth } from '../../app/AuthContext'

function LoginPage() {
  const { messages } = usePreferences()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(email, password)
      window.location.assign('/requests')
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : messages.loginFailed,
      )
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="card login-card">
        <div className="card-body p-4 p-md-5">
          <p className="text-uppercase text-primary fw-semibold small mb-2">
            {messages.serviceDesk}
          </p>
          <h1 className="h2 mb-2">{messages.signIn}</h1>
          <p className="text-body-secondary mb-4">{messages.signInDescription}</p>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="login-email">
                {messages.emailAddress}
              </label>
              <input
                autoComplete="username"
                autoFocus
                className="form-control"
                id="login-email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </div>
            <div className="mb-4">
              <label className="form-label" htmlFor="login-password">
                {messages.password}
              </label>
              <input
                autoComplete="current-password"
                className="form-control"
                id="login-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </div>
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            <button
              className="btn btn-primary w-100"
              disabled={submitting}
              type="submit"
            >
              {submitting ? messages.signingIn : messages.signIn}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
