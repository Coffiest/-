"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { watchProfile, type UserProfile } from "@/lib/userData";

/** プランと保存回数。購入や保存がサーバーで反映されると自動で更新される */
export function useProfile(): UserProfile | null {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!user) return;
    return watchProfile(user.uid, setProfile, () => setProfile(null));
  }, [user]);

  return profile;
}
