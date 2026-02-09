import { useState, useEffect } from "react";
import { supabase } from "../api/supabase";
import type { UserProfile } from "../types";
import type { User } from "@supabase/supabase-js";

export function useUserProfile(user: User | null) {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("id, username, avatar_url")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setProfile(data);
      }
    };

    fetchProfile();
  }, [user]);

  return [profile, setProfile] as const;
}
