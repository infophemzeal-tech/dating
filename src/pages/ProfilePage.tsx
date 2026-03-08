import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  Heart, MessageCircle, Settings, Camera, Edit2, 
  MapPin, BadgeCheck, Shield, Star, Users, 
  Coffee, ChevronRight, LogOut, Crown, Bell, X, Check, Loader2, Save
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import defaultProfilePhoto from "@/assets/profile-nigerian-man.jpg"; // Ensure this asset exists
import CityEditDialog from "@/components/CityEditDialog"; // Ensure this component exists
import BottomNav from "@/components/BottomNav";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useProfileStats } from "@/hooks/useProfileStats";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { profile, loading, updateProfile } = useProfile();
  const { stats } = useProfileStats();

  // --- State Management ---
  const [activeTab, setActiveTab] = useState<"profile" | "settings">("profile");
  
  // Edit States
  const [editingBio, setEditingBio] = useState(false);
  const [bioValue, setBioValue] = useState("");
  
  const [editingInterests, setEditingInterests] = useState(false);
  const [interestsValue, setInterestsValue] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState("");

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Sync State with Profile Data ---
  useEffect(() => {
    if (profile) {
      setBioValue(profile.bio || "Tell the world about yourself...");
      setInterestsValue(profile.interests || ["Travel", "Music", "Cooking"]);
    }
  }, [profile]);

  // Derived Values
  const displayName = profile?.display_name || "User";
  const userCity = profile?.city || "Lekki, Lagos";
  const age = profile?.age || 30; // Default fallback
  const interestedIn = profile?.interested_in || "female";
  const minAgePref = profile?.min_age_pref || 25;
  const maxAgePref = profile?.max_age_pref || 50;

  // --- Handlers ---

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/login");
      toast.success("Signed out successfully");
    } catch (error) {
      toast.error("Error signing out");
    }
  };

  const handleSaveBio = async () => {
    const result = await updateProfile({ bio: bioValue });
    if (result?.error) {
      toast.error("Failed to update bio");
    } else {
      toast.success("Bio updated!");
      setEditingBio(false);
    }
  };

  const handleSaveInterests = async () => {
    const result = await updateProfile({ interests: interestsValue });
    if (result?.error) {
      toast.error("Failed to update interests");
    } else {
      toast.success("Interests updated!");
      setEditingInterests(false);
    }
  };

  const addInterest = () => {
    const trimmed = newInterest.trim();
    if (!trimmed) return;
    if (interestsValue.includes(trimmed)) {
      toast.info("Interest already added");
      return;
    }
    setInterestsValue([...interestsValue, trimmed]);
    setNewInterest("");
  };

  const removeInterest = (interest: string) => {
    setInterestsValue(interestsValue.filter((i) => i !== interest));
  };

  const handleCityChange = async (city: string) => {
    const result = await updateProfile({ city });
    if (result?.error) toast.error("Failed to update location");
    else toast.success("Location updated!");
  };

  const handleGenderPrefChange = async (gender: string) => {
    const result = await updateProfile({ interested_in: gender });
    if (result?.error) toast.error("Failed to update preference");
    else toast.success("Preference updated");
  };

  const handleAgePrefChange = async (key: 'min_age_pref' | 'max_age_pref', value: number) => {
    const result = await updateProfile({ [key]: value });
    if (result?.error) toast.error("Failed to update age preference");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error("Image must be smaller than 5MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update Profile Table
      await updateProfile({ avatar_url: publicUrl });
      toast.success("Profile photo updated!");
      
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast.error("Error uploading image");
    } finally {
      setUploadingAvatar(false);
    }
  };

  // --- Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // --- Render ---
  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 dot-pattern opacity-30 pointer-events-none" />

      {/* Header / Cover Area */}
      <header className="relative">
        <div className="h-40 bg-gradient-to-r from-primary/90 to-primary relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="absolute top-4 right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        </div>

        {/* Profile Picture Container */}
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-16">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#FAF9F6] shadow-xl bg-gray-200">
              {uploadingAvatar ? (
                <div className="w-full h-full flex items-center justify-center bg-black/50 text-white">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                <img 
                  src={profile?.avatar_url || defaultProfilePhoto} 
                  alt={displayName} 
                  className="w-full h-full object-cover" 
                />
              )}
            </div>
            
            {/* Upload Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            >
              <Camera className="w-4 h-4" />
            </button>

            {/* Verified Badge */}
            <div className="absolute top-1 right-1 w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center border-2 border-[#FAF9F6] shadow-sm">
              <BadgeCheck className="w-4 h-4" />
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 max-w-lg mx-auto relative z-10">
        {/* Name & Location */}
        <div className="text-center mb-6">
          <h1 className="font-serif text-3xl font-semibold text-gray-900">
            {displayName}, {age}
          </h1>
          <CityEditDialog currentCity={userCity} onCityChange={handleCityChange}>
            <button className="inline-flex items-center justify-center gap-1.5 text-muted-foreground mt-1 hover:text-primary transition-colors py-1 px-2 rounded-md hover:bg-black/5">
              <MapPin className="w-3.5 h-3.5" />
              <span className="text-sm">{userCity}</span>
              <Edit2 className="w-3 h-3 opacity-50" />
            </button>
          </CityEditDialog>
        </div>

        {/* Premium Banner */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div 
            onClick={() => navigate("/pricing")}
            className="mb-6 p-4 rounded-xl bg-gradient-to-r from-amber-100 to-amber-50 border border-amber-200 shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">Get Gold Access</h3>
              <p className="text-xs text-amber-700">See who likes you & unlimited swipes</p>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-400" />
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { icon: Heart, label: "Likes", value: stats?.likes || 0, color: "text-rose-500", bg: "bg-rose-50" },
            { icon: Users, label: "Matches", value: stats?.matches || 0, color: "text-blue-500", bg: "bg-blue-50" },
            { icon: MessageCircle, label: "Chats", value: stats?.chats || 0, color: "text-purple-500", bg: "bg-purple-50" },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-3 text-center border-none shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-8 h-8 mx-auto mb-2 rounded-full ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <span className="font-serif text-xl font-bold block text-gray-800">{stat.value}</span>
                <span className="text-xs text-gray-500 uppercase tracking-wide">{stat.label}</span>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          {["profile", "settings"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-white text-primary shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* PROFILE TAB CONTENT */}
        {activeTab === "profile" && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="space-y-4"
          >
            {/* Dating Preferences */}
            <Card className="p-5 border-none shadow-sm space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" />
                Dating Preferences
              </h3>
              
              <div className="grid gap-4">
                {/* Gender Interest */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase mb-2 block">Interested In</label>
                  <div className="flex bg-muted/30 rounded-lg p-1">
                    {['male', 'female', 'everyone'].map((gender) => (
                      <button
                        key={gender}
                        onClick={() => handleGenderPrefChange(gender)}
                        className={`flex-1 capitalize text-sm py-1.5 rounded-md transition-all ${
                          interestedIn === gender 
                            ? "bg-white shadow text-primary font-medium" 
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        {gender === 'everyone' ? 'All' : gender}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Age Range */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-medium text-muted-foreground uppercase">Age Range</label>
                    <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{minAgePref} - {maxAgePref}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <select 
                      value={minAgePref}
                      onChange={(e) => handleAgePrefChange('min_age_pref', Number(e.target.value))}
                      className="flex-1 text-sm border border-gray-200 rounded-lg p-2 bg-transparent"
                    >
                      {Array.from({length: 40}, (_, i) => 18 + i).map(num => (
                        <option key={`min-${num}`} value={num} disabled={num > maxAgePref}>{num}</option>
                      ))}
                    </select>
                    <span className="text-gray-300">-</span>
                    <select 
                      value={maxAgePref}
                      onChange={(e) => handleAgePrefChange('max_age_pref', Number(e.target.value))}
                      className="flex-1 text-sm border border-gray-200 rounded-lg p-2 bg-transparent"
                    >
                      {Array.from({length: 40}, (_, i) => 25 + i).map(num => (
                        <option key={`max-${num}`} value={num} disabled={num < minAgePref}>{num}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </Card>

            {/* About Me */}
            <Card className="p-5 border-none shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-primary" />
                  About Me
                </h3>
                {editingBio ? (
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => setEditingBio(false)}>
                      <X className="w-4 h-4" />
                    </Button>
                    <Button size="icon" className="h-8 w-8 rounded-full" onClick={handleSaveBio}>
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => setEditingBio(true)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              
              {editingBio ? (
                <textarea
                  className="w-full text-sm p-3 rounded-lg border focus:ring-1 focus:ring-primary focus:outline-none resize-none min-h-[100px] bg-muted/10"
                  value={bioValue}
                  onChange={(e) => setBioValue(e.target.value)}
                  placeholder="Share a little about yourself..."
                />
              ) : (
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {bioValue || "No bio added yet."}
                </p>
              )}
            </Card>

            {/* Interests */}
            <Card className="p-5 border-none shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" />
                  Interests
                </h3>
                {!editingInterests ? (
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => setEditingInterests(true)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                ) : (
                   <Button size="icon" className="h-8 w-8 rounded-full" onClick={handleSaveInterests}>
                    <Check className="w-4 h-4" />
                   </Button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {editingInterests && (
                  <div className="w-full flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newInterest}
                      onChange={(e) => setNewInterest(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addInterest()}
                      placeholder="Add an interest..."
                      className="flex-1 text-sm border rounded-full px-3 py-1.5 focus:outline-none focus:border-primary"
                    />
                    <Button size="sm" onClick={addInterest} disabled={!newInterest.trim()} className="rounded-full px-4">
                      Add
                    </Button>
                  </div>
                )}

                {interestsValue.map((interest) => (
                  <span
                    key={interest}
                    className={`text-sm px-3 py-1.5 rounded-full font-medium transition-colors ${
                      editingInterests
                        ? "bg-red-50 text-red-600 border border-red-100 cursor-pointer hover:bg-red-100"
                        : "bg-primary/10 text-primary border border-primary/20"
                    }`}
                    onClick={() => editingInterests && removeInterest(interest)}
                  >
                    {interest} {editingInterests && "×"}
                  </span>
                ))}
                
                {!editingInterests && interestsValue.length === 0 && (
                  <p className="text-sm text-gray-400 italic">No interests added.</p>
                )}
              </div>
            </Card>

            <div className="flex items-center gap-3 p-4 bg-white/50 border border-white rounded-xl shadow-sm text-sm text-gray-600">
              <Shield className="w-5 h-5 text-green-500" />
              <span>Your profile is 100% verified.</span>
            </div>
          </motion.div>
        )}

        {/* SETTINGS TAB CONTENT */}
      {activeTab === "settings" && (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
    {[
      { 
        id: "notifications", 
        icon: Bell, 
        title: "Notifications", 
        sub: "Manage your alerts", 
        action: () => navigate("/settings/account") // Navigate to settings
      },
      { 
        id: "account", 
        icon: Settings, 
        title: "Account Settings", 
        sub: "Email, Password, Delete Account",
        action: () => navigate("/settings/account") // Navigate to settings
      },
      { 
        id: "privacy", 
        icon: Shield, 
        title: "Privacy Policy", 
        sub: "Read our terms",
        action: () => window.open("/privacy", "_blank") 
      },
    ].map((item) => (
      <Card 
        key={item.title} 
        onClick={item.action} // Use the action here
        className="p-4 border-none shadow-sm hover:shadow-md transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            <item.icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">{item.title}</h4>
            <p className="text-xs text-gray-500">{item.sub}</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary" />
        </div>
      </Card>
    ))}
    
    {/* Sign Out remains here as a fallback quick action */}
    <div className="pt-6">
      <Button 
        variant="outline" 
        onClick={handleSignOut}
        className="w-full text-destructive border-destructive/20 hover:bg-destructive/5 hover:text-destructive h-12 text-base"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
      <p className="text-center text-xs text-gray-400 mt-4">Version 1.2.0</p>
    </div>
  </motion.div>
)}
      </main>

      <BottomNav currentPage="profile" />
    </div>
  );
};

export default ProfilePage;