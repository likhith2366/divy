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

export function isJwtExpired(token) {
  if (!token) return true; // no token → treat as expired

  try {
    const { exp } = jwtDecode(token);

    if (!exp) return true; // token has no exp → treat as expired

    return Date.now() >= exp * 1000; // exp is in seconds
  } catch (e) {
    return true; // invalid token → treat as expired
  }
}