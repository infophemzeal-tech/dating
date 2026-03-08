import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileStats {
  likes: number;
  matches: number;
  chats: number;
}

export const useProfileStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProfileStats>({ likes: 0, matches: 0, chats: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) { setLoading(false); return; }

      // Count likes received (other users who liked/super_liked this user)
      const { count: likesCount } = await supabase
        .from("user_interactions")
        .select("*", { count: "exact", head: true })
        .eq("target_user_id", user.id)
        .in("interaction_type", ["like", "super_like"]);

      // Count matches
      const { count: matchesCount } = await supabase
        .from("matches")
        .select("*", { count: "exact", head: true })
        .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`);

      // Count unique conversations (matches with at least one message)
      const { data: userMatches } = await supabase
        .from("matches")
        .select("id")
        .or(`user_id_1.eq.${user.id},user_id_2.eq.${user.id}`);

      let chatsCount = 0;
      if (userMatches?.length) {
        const matchIds = userMatches.map((m) => m.id);
        const { count } = await supabase
          .from("messages")
          .select("match_id", { count: "exact", head: true })
          .in("match_id", matchIds);
        chatsCount = count || 0;
      }

      setStats({
        likes: likesCount || 0,
        matches: matchesCount || 0,
        chats: chatsCount,
      });
      setLoading(false);
    };
    fetchStats();
  }, [user]);

  return { stats, loading };
};
