import * as React from "react"

import {
  UNAUTHORIZED_EVENT,
  clearToken,
  getMe,
  getToken,
  login as apiLogin,
  setToken,
  signup as apiSignup,
} from "@/lib/api"
import type { User } from "@/lib/types"

type AuthContextValue = {
  user: User | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = React.useState<string | null>(() => getToken())
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState<boolean>(() => Boolean(getToken()))

  React.useEffect(() => {
    let active = true

    if (!token) {
      return () => {
        active = false
      }
    }

    getMe()
      .then((nextUser) => {
        if (active) setUser(nextUser)
      })
      .catch(() => {
        if (!active) return
        clearToken()
        setTokenState(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  React.useEffect(() => {
    const handleUnauthorized = () => {
      setTokenState(null)
      setUser(null)
      setLoading(false)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])

  const signIn = React.useCallback(async (email: string, password: string) => {
    const auth = await apiLogin(email, password)
    setToken(auth.access_token)
    setLoading(true)
    setTokenState(auth.access_token)
  }, [])

  const signUp = React.useCallback(async (email: string, password: string) => {
    const auth = await apiSignup(email, password)
    setToken(auth.access_token)
    setLoading(true)
    setTokenState(auth.access_token)
  }, [])

  const signOut = React.useCallback(() => {
    clearToken()
    setTokenState(null)
    setUser(null)
    setLoading(false)
  }, [])

  const refreshUser = React.useCallback(async () => {
    const nextUser = await getMe()
    setUser(nextUser)
  }, [])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      signIn,
      signUp,
      signOut,
      refreshUser,
    }),
    [user, token, loading, signIn, signUp, signOut, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider")
  }
  return context
}
