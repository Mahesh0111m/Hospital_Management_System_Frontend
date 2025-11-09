import React, { createContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!sessionStorage.getItem("token")
  );
  const [token, setToken] = useState(sessionStorage.getItem("token") || null);
  const [role, setRole] = useState(sessionStorage.getItem("role") || null);
  const [roleId, setRoleId] = useState(
    sessionStorage.getItem("roleId") || null
  );
  const [id, setId] = useState(sessionStorage.getItem("id") || null); // <-- added id

  const login = (newToken, userRole, newRoleId, newId) => {
    sessionStorage.setItem("token", newToken);
    sessionStorage.setItem("role", userRole);
    sessionStorage.setItem("roleId", newRoleId);
    sessionStorage.setItem("id", newId); // <-- store id
    setToken(newToken);
    setRole(userRole);
    setRoleId(newRoleId);
    setId(newId); // <-- set id in state
    setIsAuthenticated(true);
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("roleId");
    sessionStorage.removeItem("id"); // <-- remove id
    setToken(null);
    setRole(null);
    setRoleId(null);
    setId(null); // <-- clear id
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, token, role, roleId, id, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
