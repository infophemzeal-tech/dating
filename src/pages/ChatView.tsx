import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import RuNoLogo from "@/components/RuNoLogo";
import BottomNav from "@/components/BottomNav";
import ChatView from "@/components/ChatView";
import { useMatches, MatchWithProfile } from "@/hooks/useMatches";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { isOnline } from "@/hooks/usePresence";
import profileAfrican1 from "@/assets/profile-african-1.jpg";
import profileAfrican2 from "@/assets/profile-african-2.jpg";

const fallbackPhotos = [profileAfrican1, profileAfrican2];

interface LastMessage {
  content: string;
  createdAt: string;
}

// ✅ Fix 1: Explicit shape for Supabase realtime message payload
interface RealtimeMessage {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

// ✅ Fix 2: Explicit shape for profile presence rows
interface ProfilePresenceRow {
  user_id: string;
  last_seen: string | null;
}

const MessagesPage = () => {
  const { user } = useAuth();
  const { matches, loading } = useMatches();
  const [selectedMatch, setSelectedMatch] = useState<MatchWithProfile | null>(null);
  const [lastMessages, setLastMessages] = useState<Record<string, LastMessage>>({});
  const [contactLastSeen, setContactLastSeen] = useState<Record<string, string>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [totalUnread, setTotalUnread] = useState<number>(0);

  // ─── Helper: recompute totalUnread from a counts map ─────────────────────
  // ✅ Fix 3: Typed accumulator in reduce — fixes "unknown not assignable to number"
  const sumUnread = (counts: Record<string, number>): number =>
    Object.values(counts).reduce<number>((acc, n) => acc + n, 0);

  // ─── Fetch last message + unread count per match ──────────────────────────
  useEffect(() => {
    if (!matches.length || !user) return;

    const fetchLastMessages = async () => {
      const results: Record<string, LastMessage> = {};
      const unread: Record<string, number> = {};

      for (const match of matches) {
        const { data: msgData } = await supabase
          .from("messages")
          .select("content, created_at, sender_id")
          .eq("match_id", match.matchId)
          .order("created_at", { ascending: false })
          .limit(1);

        if (msgData?.[0]) {
          results[match.matchId] = {
            content: msgData[0].content,
            createdAt: msgData[0].created_at,
          };
        }

        const { count } = await supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("match_id", match.matchId)
          .eq("sender_id", match.userId)
          .gt("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

        // ✅ Fix 4: count is number | null — coerce safely
        unread[match.matchId] = count ?? 0;
      }

      setLastMessages(results);
      setUnreadCounts(unread);
      setTotalUnread(sumUnread(unread));
    };

    fetchLastMessages();
  }, [matches, user]);

  // ─── Fetch & subscribe to contact presence ────────────────────────────────
  useEffect(() => {
    if (!matches.length) return;

    const fetchPresence = async () => {
      const userIds = matches.map((m) => m.userId);
      const { data } = await supabase
        .from("profiles")
        .select("user_id, last_seen")
        .in("user_id", userIds);

      if (data) {
        const map: Record<string, string> = {};
        // ✅ Fix 5: Cast data rows to known shape — fixes ".map does not exist on unknown"
        (data as ProfilePresenceRow[]).forEach((p) => {
          if (p.last_seen) map[p.user_id] = p.last_seen;
        });
        setContactLastSeen(map);
      }
    };

    fetchPresence();

    const presenceChannel = supabase
      .channel("contacts_presence_list")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "profiles" },
        (payload) => {
          // ✅ Fix 6: Cast payload.new to known shape
          const updated = payload.new as ProfilePresenceRow;
          if (!matches.find((m) => m.userId === updated.user_id)) return;
          setContactLastSeen((prev) => ({
            ...prev,
            [updated.user_id]: updated.last_seen ?? "",
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, [matches]);

  // ─── Real-time last message + unread badge updates ────────────────────────
  useEffect(() => {
    if (!matches.length || !user) return;

    const matchIds = matches.map((m) => m.matchId);

    const msgChannel = supabase
      .channel("messages_list_realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          // ✅ Fix 7: Cast payload.new — the root cause of "unknown" errors
          const msg = payload.new as RealtimeMessage;
          if (!matchIds.includes(msg.match_id)) return;

          setLastMessages((prev) => ({
            ...prev,
            [msg.match_id]: {
              content: msg.content,
              createdAt: msg.created_at,
            },
          }));

          const isFromContact = msg.sender_id !== user.id;
          const isChatOpen = selectedMatch?.matchId === msg.match_id;

          if (isFromContact && !isChatOpen) {
            setUnreadCounts((prev) => {
              const next: Record<string, number> = {
                ...prev,
                [msg.match_id]: (prev[msg.match_id] ?? 0) + 1,
              };
              // ✅ Fix 8: sumUnread has explicit typed accumulator — no unknown inference
              setTotalUnread(sumUnread(next));
              return next;
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(msgChannel);
    };
  }, [matches, user, selectedMatch]);

  // ─── Open chat — clear its unread badge ──────────────────────────────────
  const openChat = (match: MatchWithProfile) => {
    setSelectedMatch(match);
    setUnreadCounts((prev) => {
      const next: Record<string, number> = { ...prev, [match.matchId]: 0 };
      setTotalUnread(sumUnread(next));
      return next;
    });
  };

  // ─── Render ChatView ──────────────────────────────────────────────────────
  if (selectedMatch) {
    return (
      <ChatView
        matchId={selectedMatch.matchId}
        contactName={selectedMatch.displayName}
        contactPhoto={selectedMatch.avatarUrl || fallbackPhotos[0]}
        contactUserId={selectedMatch.userId}
        onBack={() => setSelectedMatch(null)}
      />
    );
  }

  const newMatches = matches.filter((m) => !lastMessages[m.matchId]);
  const activeChats = matches.filter((m) => lastMessages[m.matchId]);

  return (
    <div className="min-h-screen bg-gradient-sunset relative">
      <div className="absolute inset-0 dot-pattern opacity-20" />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-header">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RuNoLogo size="sm" showText={false} />
            <span className="font-serif text-lg font-semibold text-foreground">Messages</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center relative">
            <MessageCircle className="w-4 h-4 text-secondary" />
            <AnimatePresence>
              {totalUnread > 0 && (
                <motion.div
                  key="badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 rounded-full flex items-center justify-center px-1"
                >
                  <span className="text-[9px] font-bold text-white leading-none">
                    {totalUnread > 99 ? "99+" : totalUnread}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-24 px-3 sm:px-4 relative z-10">
        <div className="max-w-lg mx-auto space-y-4">

          {loading ? (
            <div className="flex flex-col items-center py-20 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground text-sm">Syncing conversations...</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="flex flex-col items-center py-20 gap-3 text-center opacity-80">
              <Sparkles className="w-12 h-12 text-primary/50" />
              <h3 className="font-serif text-xl font-semibold">Start Swiping</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                You need to match with someone before you can chat.
              </p>
            </div>
          ) : (
            <>
              {/* ── New Matches — Stories Row ── */}
              {newMatches.length > 0 && (
                <div className="mb-2">
                  <h3 className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider pl-1">
                    New Matches
                  </h3>
                  <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide -mx-1 px-1">
                    {newMatches.map((match, i) => {
                      const online = isOnline(contactLastSeen[match.userId] ?? null);
                      return (
                        <button
                          key={match.matchId}
                          onClick={() => openChat(match)}
                          className="flex-shrink-0 flex flex-col items-center gap-1.5 group"
                          style={{ minWidth: "64px" }}
                        >
                          <div className="relative">
                            <div
                              className="rounded-full overflow-hidden border-2 border-primary p-0.5 transition-transform duration-200 group-active:scale-95 shadow-md"
                              style={{ width: "60px", height: "60px" }}
                            >
                              <div className="w-full h-full rounded-full overflow-hidden">
                                <img
                                  src={match.avatarUrl || fallbackPhotos[i % 2]}
                                  alt={match.displayName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                            <div
                              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${
                                online ? "bg-green-500" : "bg-primary"
                              }`}
                            />
                          </div>
                          <span
                            className="text-[11px] font-semibold truncate text-center leading-tight"
                            style={{ maxWidth: "60px" }}
                          >
                            {match.displayName.split(" ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Active Chats ── */}
              {activeChats.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider pl-1">
                    Recent Chats
                  </h3>
                  <div className="space-y-2">
                    <AnimatePresence initial={false}>
                      {activeChats.map((match, index) => {
                        const last = lastMessages[match.matchId];
                        const online = isOnline(contactLastSeen[match.userId] ?? null);
                        const unread = unreadCounts[match.matchId] ?? 0;

                        return (
                          <motion.div
                            key={match.matchId}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ delay: index * 0.04, duration: 0.2 }}
                          >
                            <button onClick={() => openChat(match)} className="w-full text-left">
                              <Card
                                variant="interactive"
                                className="p-3 sm:p-4 flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all"
                              >
                                {/* Avatar + online dot */}
                                <div className="relative flex-shrink-0">
                                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden shadow-sm bg-gray-100">
                                    <img
                                      src={match.avatarUrl || fallbackPhotos[index % 2]}
                                      alt={match.displayName}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  {online && (
                                    <span className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                                  )}
                                </div>

                                {/* Text */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-0.5">
                                    <span
                                      className={`text-sm sm:text-base truncate pr-2 ${
                                        unread > 0
                                          ? "font-bold text-gray-900"
                                          : "font-semibold text-gray-800"
                                      }`}
                                    >
                                      {match.displayName}
                                    </span>
                                    {last && (
                                      <span className="text-[11px] text-muted-foreground shrink-0">
                                        {new Date(last.createdAt).toLocaleTimeString([], {
                                          hour: "numeric",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between gap-2">
                                    <p
                                      className={`text-xs sm:text-sm truncate ${
                                        unread > 0
                                          ? "text-gray-800 font-medium"
                                          : "text-gray-500"
                                      }`}
                                    >
                                      {last ? last.content : "Tap to start chatting..."}
                                    </p>
                                    {/* Unread badge */}
                                    <AnimatePresence>
                                      {unread > 0 && (
                                        <motion.span
                                          key="unread"
                                          initial={{ scale: 0 }}
                                          animate={{ scale: 1 }}
                                          exit={{ scale: 0 }}
                                          className="shrink-0 min-w-[20px] h-5 bg-primary rounded-full flex items-center justify-center px-1.5"
                                        >
                                          <span className="text-[10px] font-bold text-white">
                                            {unread > 99 ? "99+" : unread}
                                          </span>
                                        </motion.span>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                </div>
                              </Card>
                            </button>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {newMatches.length === 0 && activeChats.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-10">
                  Loading conversations...
                </p>
              )}
            </>
          )}
        </div>
      </main>

      <BottomNav currentPage="messages" />
    </div>
  );
};

export default MessagesPage;