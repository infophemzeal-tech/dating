import { motion } from "framer-motion";
import { MessageCircle, Sparkles, Loader2, Users } from "lucide-react";
import RuNoLogo from "@/components/RuNoLogo";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import { useMatches } from "@/hooks/useMatches";
import profileAfrican1 from "@/assets/profile-african-1.jpg";
import profileAfrican2 from "@/assets/profile-african-2.jpg";
import profileAfrican3 from "@/assets/profile-african-3.jpg";

const fallbackPhotos = [profileAfrican1, profileAfrican2, profileAfrican3];

const MatchesPage = () => {
  const navigate = useNavigate();
  const { matches, loading } = useMatches();

  return (
    <div className="min-h-screen bg-gradient-sunset pb-24 relative">
      <div className="absolute inset-0 dot-pattern opacity-20" />

      <header className="fixed top-0 left-0 right-0 z-50 glass-header">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RuNoLogo size="sm" showText={false} />
            <span className="font-serif text-lg font-semibold">Matches</span>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 relative z-10">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/10 mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {loading ? "Loading..." : `${matches.length} mutual match${matches.length !== 1 ? "es" : ""}`}
              </span>
            </motion.div>
            <p className="text-muted-foreground">These people liked you back. Say hello!</p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-20 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground text-sm">Finding your matches...</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="flex flex-col items-center py-20 gap-3 text-center">
              <Users className="w-12 h-12 text-muted-foreground/50" />
              <h3 className="font-serif text-xl font-semibold">No matches yet</h3>
              <p className="text-muted-foreground text-sm">Keep swiping — your match is just around the corner!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {matches.map((match, index) => (
                <motion.div key={match.matchId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}>
                  <Card variant="interactive" className="overflow-hidden" onClick={() => navigate("/messages")}>
                    <div className="flex items-start gap-4 p-4">
                      <div className="relative flex-shrink-0">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-soft">
                          <img
                            src={match.avatarUrl || fallbackPhotos[index % fallbackPhotos.length]}
                            alt={match.displayName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-xl font-semibold">
                          {match.displayName}{match.age ? `, ${match.age}` : ""}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {match.city || "Nearby"} • Matched {new Date(match.matchedAt).toLocaleDateString()}
                        </p>
                        {match.interests && (
                          <div className="flex flex-wrap gap-1.5">
                            {match.interests.slice(0, 3).map((interest) => (
                              <span key={interest} className="px-2 py-1 rounded-full bg-muted text-xs border border-border/30">
                                {interest}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <button className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:shadow-glow hover:scale-110">
                        <MessageCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav currentPage="matches" />
    </div>
  );
};

export default MatchesPage;
