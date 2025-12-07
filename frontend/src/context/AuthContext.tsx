import React, { createContext, useContext, useState, ReactNode } from "react";
import jwtDecode from "jwt-decode";

interface AuthContextType {
  token: string | null;
  role: string | null;
  userId: number | null;
  email: string | null;
  login: (
    token: string,
    role?: string,
    userId?: number,
    email?: string
  ) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface DecodedToken {
  nameid?: string;
  role?: string;
  email?: string;
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/email"?: string;
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"?: string;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [role, setRole] = useState<string | null>(localStorage.getItem("role"));
  const [userId, setUserId] = useState<number | null>(
    localStorage.getItem("userId")
      ? Number(localStorage.getItem("userId"))
      : null
  );
  const [email, setEmail] = useState<string | null>(
    localStorage.getItem("email")
  );

  const login = (
    newToken: string,
    userRole?: string,
    id?: number,
    userEmail?: string
  ) => {
    let newRole = userRole;
    let newUserId = id;
    let newEmail = userEmail;

    // If role, userId, or email are not provided, decode from token
    if (!newRole || !newUserId || !newEmail) {
      try {
        const decodedToken = jwtDecode<DecodedToken>(newToken);

        const decodedRole =
          decodedToken.role ||
          decodedToken[
            "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
          ];

        const decodedNameId =
          decodedToken.nameid ||
          decodedToken[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
          ];

        const decodedEmail =
          decodedToken.email ||
          decodedToken[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/email"
          ] ||
          decodedToken[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
          ];

        newRole = newRole || decodedRole;
        newUserId =
          newUserId || (decodedNameId ? Number(decodedNameId) : undefined);
        newEmail = newEmail || decodedEmail;
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }

    if (newToken) setToken(newToken);
    if (newRole) setRole(newRole);
    if (newUserId) setUserId(newUserId);
    if (newEmail) setEmail(newEmail);

    if (newToken) localStorage.setItem("token", newToken);
    if (newRole) localStorage.setItem("role", newRole);
    if (newUserId) localStorage.setItem("userId", newUserId.toString());
    if (newEmail) localStorage.setItem("email", newEmail);
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setUserId(null);
    setEmail(null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");
  };

  return (
    <AuthContext.Provider value={{ token, role, userId, email, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
