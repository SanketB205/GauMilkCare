import { createContext, useContext, useState } from 'react'
import { authService } from '../services/authService'
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)
export function AuthProvider({ children }) {
  const [id, set] = useState(authService.current)
  const value = {
    id,
    login: (...args) => set(authService.login(...args)),
    registerUser: (profile) => set(authService.register(profile)),
    logout: () => {
      authService.logout()
      set(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
