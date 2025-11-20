import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";

// to get current user
export const useAuthUser = () => { 
  return useMemo(() => {
    const token = Cookies.get("jwt_token");

    if (!token) return null;

    try {
      return jwtDecode(token);
    } catch (err) {
      return null;
    }
  }, []);
};