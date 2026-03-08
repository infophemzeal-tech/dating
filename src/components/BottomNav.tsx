import { Heart, MessageCircle, Users, Coffee } from "lucide-react";
import { useNavigate } from "react-router-dom";

const navItems = [
  { id: "discover", icon: Heart, label: "Discover", path: "/discover" },
  { id: "matches", icon: Users, label: "Matches", path: "/matches" },
  { id: "messages", icon: MessageCircle, label: "Messages", path: "/messages" },
  { id: "profile", icon: Coffee, label: "Profile", path: "/profile" },
];

const BottomNav = ({ currentPage }: { currentPage: string }) => {
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-header border-t border-b-0 z-50">
      <div className="max-w-md mx-auto flex items-center justify-around py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all duration-300 ${
              currentPage === item.id ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <item.icon
              className={`w-6 h-6 transition-transform duration-300 ${
                currentPage === item.id ? "fill-primary/20 scale-110" : ""
              }`}
            />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
