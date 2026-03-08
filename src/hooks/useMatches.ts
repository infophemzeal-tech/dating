import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface MatchWithProfile {
  matchId: string;
  userId: string;
  displayName: string;
  avatarUrl: string;
  lastMessage?: string;
}

export const useMatches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchMatches = async () => {
      try {
        setLoading(true);
        
        // 1. Get the matches table (Using user1_id and user2_id per your Error logs)
        const { data: matchesData, error: matchesError } = await supabase
          .from("matches")
          .select("*")
          // UPDATED COLUMN NAMES HERE:
          .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

        if (matchesError) throw matchesError;

        if (!matchesData || matchesData.length === 0) {
          setMatches([]);
          setLoading(false);
          return;
        }

        // 2. Identify the "Other Person's" User ID
        // We use 'any' here because your local typescript types are slightly out of sync with the live DB
        const partnerIds = matchesData.map((m: any) => 
          m.user1_id === user.id ? m.user2_id : m.user1_id
        );

        // 3. Fetch the Profiles for those User IDs manually
        const { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("user_id, display_name, avatar_url")
          .in("user_id", partnerIds);

        if (profilesError) throw profilesError;

        // 4. Combine the data (Manual Join)
        const combinedData: MatchWithProfile[] = matchesData
          .map((match: any) => {
            // Find who the other person is
            const otherUserId = match.user1_id === user.id ? match.user2_id : match.user1_id;
            
            // Find that person's profile details
            const profile = profilesData?.find(p => p.user_id === otherUserId);

            // Even if profile is missing, we shouldn't crash
            if (!profile) return null; 

            return {
              matchId: match.id,
              userId: otherUserId,
              displayName: profile.display_name || "Unknown User",
              avatarUrl: profile.avatar_url || "",
            };
          })
          .filter((item): item is MatchWithProfile => item !== null);

        setMatches(combinedData);
      } catch (error: any) {
        console.error("Error fetching matches:", error);
        if (error.code !== "PGRST116") { 
           // Only show toast if it's a real error, not just 'no rows'
           console.log("Supabase error detail:", error.message); 
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [user]);

  return { matches, loading };
};