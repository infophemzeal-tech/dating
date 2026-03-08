import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface UserProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  city: string | null;
  bio: string | null;
  age: number | null;
  interests: string[] | null;
  gender: string | null;
  interested_in: string | null;
  min_age_pref: number | null;
  max_age_pref: number | null;
}

export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isMounted = useRef(true);

  const fetchProfile = useCallback(async () => {
    if (!user) { setLoading(false); return; }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!isMounted.current) return;

    if (error) {
      console.error("Failed to fetch profile:", error.message);
    } else {
      setProfile(data as UserProfile);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    isMounted.current = true;
    fetchProfile();
    return () => { isMounted.current = false; };
  }, [fetchProfile]);

  const updateProfile = useCallback(async (
    updates: Partial<Omit<UserProfile, "id" | "user_id">>
  ): Promise<{ error: any | null }> => {
    if (!user) return { error: new Error("Not authenticated") };

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("user_id", user.id);
    setSaving(false);

    if (!isMounted.current) return { error };

    if (error) {
      console.error("Failed to update profile:", error.message);
      toast.error("Failed to save changes");
    } else {
      // Optimistic update
      setProfile((prev) => prev ? { ...prev, ...updates } : prev);
    }

    return { error };
  }, [user]);

  const isProfileComplete = Boolean(
    profile?.display_name && profile?.gender && profile?.age
  );

  return {
    profile,
    loading,
    saving,
    updateProfile,
    refetch: fetchProfile,
    isProfileComplete,
  };
};