import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageType: string;
  createdAt: string;
}

export const useMessages = (matchId: string | null) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const mapRow = (r: any): ChatMessage => ({
    id: r.id,
    matchId: r.match_id,
    senderId: r.sender_id,
    content: r.content,
    messageType: r.message_type,
    createdAt: r.created_at,
  });

  useEffect(() => {
    if (!matchId || !user) return;
    setLoading(true);

    const fetch = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true });
      setMessages((data || []).map(mapRow));
      setLoading(false);
    };
    fetch();

    const channel = supabase
      .channel(`messages:${matchId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `match_id=eq.${matchId}` },
        (payload) => {
          setMessages((prev) => [...prev, mapRow(payload.new)]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [matchId, user]);

  const sendMessage = useCallback(
    async (content: string, messageType = "text") => {
      if (!matchId || !user) return;
      await supabase.from("messages").insert({
        match_id: matchId,
        sender_id: user.id,
        content,
        message_type: messageType,
      });
    },
    [matchId, user]
  );

  return { messages, loading, sendMessage };
};
