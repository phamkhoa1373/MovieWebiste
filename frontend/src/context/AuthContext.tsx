import { createContext, useContext } from "react";
import type { UseAuthResult } from "../types";

export const AuthContext = createContext<UseAuthResult | null>(null);

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  return (
    ctx ?? {
      user: null,
      role: null,
      username: null,
      avatar_url: null,
      loading: true,
    }
  );
};
