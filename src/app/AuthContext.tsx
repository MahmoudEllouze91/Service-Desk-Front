/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export interface AuthUser {
  id: string
  email: string
  firstname: string | null
  lastname: string | null
  role: 'REQUESTER' | 'OPERATOR' | 'MANAGER'
}

type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error'

interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')
const AuthContext = createContext<AuthContextValue | null>(null)

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'string' &&
    typeof user.email === 'string' &&
    (typeof user.firstname === 'string' || user.firstname === null) &&
    (typeof user.lastname === 'string' || user.lastname === null) &&
    (user.role === 'REQUESTER' ||
      user.role === 'OPERATOR' ||
      user.role === 'MANAGER')
  )
}

async function responseError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message
      if (typeof message === 'string') {
        return message
      }
    }
  } catch {
    // Use the HTTP status when the server response is not JSON.
  }
  return `Request failed (HTTP ${response.status}).`
}

function requireUser(value: unknown): AuthUser {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('user' in value) ||
    !isAuthUser((value as { user?: unknown }).user)
  ) {
    throw new Error('The authentication API returned an unexpected response.')
  }
  return (value as { user: AuthUser }).user
}

async function fetchSession(signal?: AbortSignal): Promise<AuthUser | null> {
  const response = await fetch(`${apiBaseUrl}/auth/session`, { signal })
  if (response.status === 401) {
    return null
  }
  if (!response.ok) {
    throw new Error(await responseError(response))
  }
  return requireUser(await response.json())
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshSession = useCallback(async () => {
    try {
      const currentUser = await fetchSession()
      setUser(currentUser)
      setError(null)
      setStatus(currentUser ? 'authenticated' : 'anonymous')
    } catch (sessionError) {
      setUser(null)
      setStatus('error')
      setError(
        sessionError instanceof Error
          ? sessionError.message
          : 'Could not check the current session.',
      )
    }
  }, [])

  useEffect(() => {
    let active = true
    void fetchSession()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
          setError(null)
          setStatus(currentUser ? 'authenticated' : 'anonymous')
        }
      })
      .catch((sessionError: unknown) => {
        if (active) {
          setUser(null)
          setStatus('error')
          setError(
            sessionError instanceof Error
              ? sessionError.message
              : 'Could not check the current session.',
          )
        }
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setError(null)
    const response = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!response.ok) {
      throw new Error(await responseError(response))
    }
    setUser(requireUser(await response.json()))
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    const response = await fetch(`${apiBaseUrl}/auth/logout`, {
      method: 'POST',
    })
    if (!response.ok) {
      throw new Error(await responseError(response))
    }
    setUser(null)
    setStatus('anonymous')
  }, [])

  return (
    <AuthContext.Provider
      value={{ status, user, error, login, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return auth
}
