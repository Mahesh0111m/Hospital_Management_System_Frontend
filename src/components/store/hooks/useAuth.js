import { useContext } from "react";
import AuthContext from "../AuthContext"; // adjust path

const useAuth = () => {
  const { isAuthenticated, token, role, roleId, id , login, logout } = useContext(AuthContext);

  return {
    isAuthenticated,
    token,
    role,
      roleId,
    id,
    login,
    logout
  };
};

export default useAuth;