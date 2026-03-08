import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { 
  Heart, X, MessageCircle, Flame, Filter, 
  MapPin, ChevronDown, Users, Loader2
} from "lucide-react";
import { useUserInteractions } from "@/hooks/useUserInteractions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import RuNoLogo from "@/components/RuNoLogo";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import profileAfrican1 from "@/assets/profile-african-1.jpg";
import profileAfrican2 from "@/assets/profile-african-2.jpg";
import profileAfrican3 from "@/assets/profile-african-3.jpg";
import profileAfrican4 from "@/assets/profile-african-4.jpg";
import profileAfrican5 from "@/assets/profile-african-5.jpg";
import profileAfrican6 from "@/assets/profile-african-6.jpg";

const fallbackPhotos = [
  profileAfrican1, profileAfrican2, profileAfrican3,
  profileAfrican4, profileAfrican5, profileAfrican6
];

interface Profile {
  id: string;
  user_id: string;
  name: string;
  age: number;
  location: string;
  photo: string;
  bio: string;
  interests: string[];
}

const DiscoverPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"left" | "right" | "up" | null>(null);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const { recordInteraction, isLoading } = useUserInteractions();
  const isMounted = useRef(true);

  const fetchProfiles = useCallback(async () => {
    if (!user) { setLoadingProfiles(false); return; }

    // Run all queries in parallel for performance
    const [interactionsRes, matchesRes, profilesRes] = await Promise.all([
      supabase
        .from("user_interactions")
        .select("target_user_id")
        .eq("user_id", user.id),
      supabase
        .from("matches")
        .select("user1_id, user2_id")
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`),
      supabase
        .from("profiles")
        .select("*")
        .neq("user_id", user.id),
    ]);

    if (!isMounted.current) return;

    // Build exclusion sets
    const swipedIds = new Set(
      (interactionsRes.data || []).map((i) => i.target_user_id)
    );
    const matchedIds = new Set(
      (matchesRes.data || []).map((m) =>
        m.user1_id === user.id ? m.user2_id : m.user1_id
      )
    );

    if (!profilesRes.error) {
      setProfiles(
        (profilesRes.data || [])
          .filter((p) => !swipedIds.has(p.user_id) && !matchedIds.has(p.user_id))
          .map((p, i) => ({
            id: p.id,
            user_id: p.user_id,
            name: p.display_name || "Someone",
            age: p.age || 35,
            location: p.city || "Lagos",
            photo: p.avatar_url || fallbackPhotos[i % fallbackPhotos.length],
            bio: p.bio || "Hey there! Looking to connect.",
            interests: p.interests || ["Travel", "Music"],
          }))
      );
    }
    setLoadingProfiles(false);
  }, [user]);

  useEffect(() => {
    isMounted.current = true;
    setCurrentIndex(0);
    fetchProfiles();
    return () => { isMounted.current = false; };
  }, [fetchProfiles]);

  const currentProfile = profiles[currentIndex];

  const advanceToNext = useCallback(() => {
    if (currentIndex < profiles.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setProfiles([]);
    }
  }, [currentIndex, profiles.length]);

  const handleSwipe = useCallback(async (
    swipeDirection: "left" | "right",
    interactionType: "like" | "pass"
  ) => {
    if (!currentProfile || isLoading) return;
    setDirection(swipeDirection);
    await recordInteraction(currentProfile.user_id, interactionType);
    setTimeout(() => {
      if (isMounted.current) { setDirection(null); advanceToNext(); }
    }, 300);
  }, [currentProfile, isLoading, recordInteraction, advanceToNext]);

  const handleSuperLike = useCallback(async () => {
    if (!currentProfile || isLoading) return;
    setDirection("up");
    await recordInteraction(currentProfile.user_id, "super_like");
    setTimeout(() => {
      if (isMounted.current) { setDirection(null); advanceToNext(); }
    }, 300);
  }, [currentProfile, isLoading, recordInteraction, advanceToNext]);

  const handleDragEnd = useCallback((
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const threshold = 100;
    if (info.offset.x > threshold) handleSwipe("right", "like");
    else if (info.offset.x < -threshold) handleSwipe("left", "pass");
  }, [handleSwipe]);

  const handleReset = useCallback(async () => {
    if (!user) return;
    await supabase.from("user_interactions").delete().eq("user_id", user.id);
    setCurrentIndex(0);
    setLoadingProfiles(true);
    fetchProfiles();
  }, [user, fetchProfiles]);

  return (
    <div className="min-h-screen bg-gradient-sunset relative">
      <div className="absolute inset-0 dot-pattern opacity-20" />

      <header className="fixed top-0 left-0 right-0 z-50 glass-header">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate("/")}>
            <RuNoLogo size="sm" />
          </button>
          <nav className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Filter className="w-5 h-5" />
            </Button>
          </nav>
        </div>
      </header>

      <main className="pt-20 pb-24 px-4 relative z-10">
        <div className="max-w-md mx-auto">
          {loadingProfiles ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground text-sm">Finding people near you...</p>
            </div>
          ) : profiles.length === 0 || !currentProfile ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
              <Users className="w-12 h-12 text-muted-foreground/50" />
              <h3 className="font-serif text-xl font-semibold">You've seen everyone!</h3>
              <p className="text-muted-foreground text-sm">
                Check back soon — new people join every day!
              </p>
              <Button variant="outline" className="mt-4" onClick={handleReset}>
                Reset & Discover Again
              </Button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProfile.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{
                  opacity: 1, scale: 1,
                  x: direction === "left" ? -300 : direction === "right" ? 300 : 0,
                  rotate: direction === "left" ? -15 : direction === "right" ? 15 : 0,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                className="cursor-grab active:cursor-grabbing"
              >
                <ProfileCard profile={currentProfile} />
              </motion.div>
            </AnimatePresence>
          )}

          {currentProfile && (
            <div className="flex items-center justify-center gap-3 sm:gap-4 mt-6">
              <Button variant="circle" size="icon-lg"
                onClick={() => handleSwipe("left", "pass")} disabled={isLoading}
                className="w-12 h-12 sm:w-14 sm:h-14 hover:scale-110 active:scale-95">
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
              </Button>
              <Button variant="circle" size="icon"
                onClick={handleSuperLike} disabled={isLoading}
                className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-gold to-accent border-0 hover:scale-110 active:scale-95">
                <Flame className="w-5 h-5 text-primary-foreground" />
              </Button>
              <Button variant="hero" size="icon-lg"
                onClick={() => handleSwipe("right", "like")} disabled={isLoading}
                className="w-12 h-12 sm:w-14 sm:h-14 hover:scale-110 active:scale-95">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
              <Button variant="circle" size="icon"
                onClick={() => navigate("/messages")}
                className="w-10 h-10 sm:w-11 sm:h-11 hover:scale-110 active:scale-95">
                <MessageCircle className="w-5 h-5 text-secondary" />
              </Button>
            </div>
          )}
        </div>
      </main>

      <BottomNav currentPage="discover" />
    </div>
  );
};

const ProfileCard = ({ profile }: { profile: Profile }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card variant="profile" className="overflow-hidden border-0 shadow-elevated">
      <div className="relative aspect-[3/4]">
        <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-primary-foreground">
          <h2 className="font-serif text-3xl font-semibold mb-1">
            {profile.name}, {profile.age}
          </h2>
          <div className="flex items-center gap-2 text-primary-foreground/80 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{profile.location}</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <p className="text-foreground leading-relaxed mb-4">{profile.bio}</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {profile.interests.map((interest) => (
            <span key={interest}
              className="px-3 py-1 rounded-full bg-muted text-sm font-medium border border-border/50">
              {interest}
            </span>
          ))}
        </div>
        <button onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-full justify-center py-1">
          <span>{expanded ? "Show less" : `See more about ${profile.name}`}</span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden">
              <div className="pt-6">
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/30">
                  <p className="text-foreground leading-relaxed">{profile.bio}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};

export default DiscoverPage;