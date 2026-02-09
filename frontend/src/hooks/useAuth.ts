import { useEffect, useState } from "react";
import { supabase } from "../api/supabase";
import type { User } from "@supabase/supabase-js";
import type { UseAuthResult } from "../types";
import { getMe } from "../api/authApi";

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"admin" | "user" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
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
        const me = await getMe();
        if (mounted) setRole(me.data.role ?? "user");
      } catch {
        if (mounted) setRole("user");
      }

      setLoading(false);
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setRole(null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, role, loading };
}
