import { useEffect, useState } from "react";
import { supabase } from "../api/supabase";
import { getMe } from "../api/authApi";
import { AuthContext } from "./AuthContext";
import type { User } from "@supabase/supabase-js";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"admin" | "user" | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [avatar_url, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const { data } = await supabase.auth.getUser();

      if (!mounted) return;

      if (!data.user) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }

      setUser(data.user);

      try {
        const res = await getMe();
        if (mounted) {
          setRole(res.data.role ?? "user");
          setUsername(res.data.username);
          setAvatarUrl(res.data.avatar_url);
        }
      } catch {
        if (mounted) {
          setRole("user");
          setUsername(null);
          setAvatarUrl(null);
        }
      }

      setLoading(false);
    };

    init();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, username, avatar_url, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
