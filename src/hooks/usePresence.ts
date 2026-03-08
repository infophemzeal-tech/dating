import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const ONLINE_THRESHOLD_MS = 2 * 60 * 1000; // 2 minutes

export const isOnline = (lastSeen: string | null): boolean => {
  if (!lastSeen) return false;
  return Date.now() - new Date(lastSeen).getTime() < ONLINE_THRESHOLD_MS;
};

export const useHeartbeat = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const updateLastSeen = async () => {
      await supabase
        .from("profiles")
        .update({ last_seen: new Date().toISOString() })
        .eq("user_id", user.id);
    };

    updateLastSeen();
    const interval = setInterval(updateLastSeen, 30_000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") updateLastSeen();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [user]);
};

export const useContactPresence = (contactUserId: string | null) => {
  const [lastSeen, setLastSeen] = useState<string | null>(null);

  useEffect(() => {
    if (!contactUserId) return;

    const fetchInitial = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("last_seen")
        .eq("user_id", contactUserId)
        .single();
      if (data) setLastSeen(data.last_seen);
    };
    fetchInitial();

    const channel = supabase
      .channel(`presence_${contactUserId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `user_id=eq.${contactUserId}`,
        },
        (payload) => {
          setLastSeen(payload.new.last_seen ?? null);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [contactUserId]);

  return { lastSeen, online: isOnline(lastSeen) };
};