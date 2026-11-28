import { createContext, useContext, ReactNode } from "react";
import { useState } from "react";

type AuthContextType = {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
};

const AuthContext = {
  AuthContext: createContext<AuthContextType | undefined>(undefined),
  useAuth: () => {
    const ctx = useContext(AuthContext.AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
  },
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  return (
    <AuthContext.AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.AuthContext.Provider>
  );
};

export const AuthConsumer = ({ children }: { children: ReactNode }) => {
  const context = useContext(AuthContext.AuthContext);
  if (!context) throw new Error("AuthConsumer must be used within AuthProvider");
  return <>{children}</>;
};

export default AuthProvider;