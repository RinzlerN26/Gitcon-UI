import {
  useState,
  type ReactNode,
} from "react"
import api from "../services/api"
import { AuthContext } from "@/context/AuthContext"

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("gitcon_token")
  )

  const login = async (username: string, password: string) => {
    const response = await api.post("/auth/login", {
      username,
      password,
    })

    const receivedToken = response.data.token

    localStorage.setItem("gitcon_token", receivedToken)

    setToken(receivedToken)
  }

  const logout = () => {
    localStorage.removeItem("gitcon_token")
    setToken(null)
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}