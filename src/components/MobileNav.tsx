import { useState } from "react";
import { Menu, X, Heart, Users, MessageCircle, Coffee, Sparkles, Tag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const MobileNav = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { label: "Home", to: "/", icon: Sparkles },
    { label: "Discover", to: "/discover", icon: Heart },
    { label: "Matches", to: "/matches", icon: Users },
    { label: "Messages", to: "/messages", icon: MessageCircle },
    { label: "Upgrade", to: "/pricing", icon: Tag },
    { label: "Profile", to: "/profile", icon: Coffee },
  ];

  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(!open)} className="p-2 text-foreground rounded-xl hover:bg-muted/50 transition-colors">
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-16 left-4 right-4 bg-card/95 backdrop-blur-xl border border-border/30 rounded-2xl shadow-elevated z-50 overflow-hidden"
            >
              <nav className="p-3 flex flex-col gap-0.5">
                {links.map((link, i) => (
                  <motion.div key={link.to} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}>
                    <Link to={link.to} onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-300">
                      <link.icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
                <div className="flex gap-3 mt-2 pt-3 border-t border-border/30 px-1">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={() => { navigate("/login"); setOpen(false); }}>
                    Sign In
                  </Button>
                  <Button variant="hero" size="sm" className="flex-1" onClick={() => { navigate("/onboarding"); setOpen(false); }}>
                    Get Started
                  </Button>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileNav;
