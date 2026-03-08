import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, ArrowRight, ArrowLeft, Camera, User, 
  MapPin, Calendar, Users, Sparkles, CheckCircle2, Loader2, Image, PenLine
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useNavigate } from "react-router-dom";
import RuNoLogo from "@/components/RuNoLogo";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useOnboardingPhotos } from "@/hooks/useOnboardingPhotos";

type LifeStage = "widow" | "widower" | "divorced" | "single-parent" | "";
type LookingFor = "relationship" | "friendship" | "both" | "";
type Gender = "male" | "female" | "non-binary" | "prefer-not-to-say" | "";
type InterestedIn = "male" | "female" | "";

interface OnboardingData {
  firstName: string; age: string; location: string; gender: Gender;
  lifeStage: LifeStage; hasChildren: boolean | null; lookingFor: LookingFor;
  bio: string; interests: string[]; interestedIn: InterestedIn;
  minAgePref: number; maxAgePref: number;
}

const initialData: OnboardingData = {
  firstName: "", age: "", location: "", gender: "", lifeStage: "",
  hasChildren: null, lookingFor: "", bio: "", interests: [],
  interestedIn: "", minAgePref: 35, maxAgePref: 60,
};

const allInterests = [
  "Travel", "Cooking", "Reading", "Hiking", "Music", "Art", 
  "Photography", "Gardening", "Yoga", "Dancing", "Movies", 
  "Wine", "Fitness", "Volunteering", "Pets", "Nature"
];

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(initialData);
  const [saving, setSaving] = useState(false);
  const photoHook = useOnboardingPhotos();

  const totalSteps = 8;
  const progress = ((step + 1) / totalSteps) * 100;

  const updateData = (updates: Partial<OnboardingData>) => setData(prev => ({ ...prev, ...updates }));
  
  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const updates: Record<string, any> = {
        display_name: data.firstName || undefined,
        age: data.age ? parseInt(data.age) : undefined,
        city: data.location || undefined,
        gender: data.gender || undefined,
        bio: data.bio || undefined,
        interests: data.interests.length > 0 ? data.interests : undefined,
        interested_in: data.interestedIn || undefined,
        min_age_pref: data.minAgePref,
        max_age_pref: data.maxAgePref,
      };

      const firstPhoto = photoHook.photos.find(Boolean);
      if (firstPhoto) {
        updates.avatar_url = firstPhoto;
      }

      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user.id);

      if (error) throw error;
      
      toast({ title: "Profile created!", description: "Welcome to RUNO!" });
      navigate("/discover");
    } catch (error: any) {
      console.error("Save error:", error);
      toast({ title: "Error saving profile", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const nextStep = () => { 
    if (step < totalSteps - 1) setStep(step + 1); 
    else saveProfile(); 
  };
  const prevStep = () => { if (step > 0) setStep(step - 1); };
  const toggleInterest = (interest: string) => {
    setData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest) ? prev.interests.filter(i => i !== interest) : [...prev.interests, interest]
    }));
  };

  const renderStep = () => {
    switch (step) {
      case 0: return <WelcomeStep />;
      case 1: return <BasicInfoStep data={data} updateData={updateData} />;
      case 2: return <LifeStageStep data={data} updateData={updateData} />;
      case 3: return <LookingForStep data={data} updateData={updateData} />;
      case 4: return <DatingPrefsStep data={data} updateData={updateData} />;
      case 5: return <BioStep data={data} updateData={updateData} />;
      case 6: return <InterestsStep data={data} toggleInterest={toggleInterest} allInterests={allInterests} />;
      case 7: return <PhotosStep photos={photoHook.photos} uploading={photoHook.uploading} onSelect={photoHook.handleFileSelect} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-sunset flex flex-col relative overflow-hidden">
      <div className="absolute top-20 -right-20 w-60 h-60 bg-primary/5 animate-blob-morph animate-float-slow" />
      <div className="absolute bottom-20 -left-20 w-48 h-48 bg-accent/5 animate-blob-morph animate-float-delayed" />
      <div className="absolute inset-0 dot-pattern opacity-20" />
      
      <header className="p-4 relative z-10">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <RuNoLogo size="sm" />
          {step > 0 && (
            <span className="text-sm text-muted-foreground font-medium">
              Step {step} of {totalSteps - 1}
            </span>
          )}
        </div>
      </header>

      {step > 0 && (
        <div className="px-4 relative z-10">
          <div className="max-w-lg mx-auto">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-hero rounded-full"
                initial={{ width: 0 }} animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center p-4 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div key={step}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg">
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="p-4 relative z-10">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          {step > 0 ? (
            <Button variant="ghost" onClick={prevStep}>
              <ArrowLeft className="w-4 h-4 mr-2" />Back
            </Button>
          ) : <div />}
          <Button variant="hero" onClick={nextStep} disabled={saving} className="group">
            {saving ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
            ) : (
              <>{step === 0 ? "Let's Begin" : step === totalSteps - 1 ? "Complete Profile" : "Continue"}
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" /></>
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
};

const WelcomeStep = () => (
  <div className="text-center">
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mb-8">
      <RuNoLogo size="lg" showText={false} className="justify-center" />
    </motion.div>
    <h1 className="font-serif text-4xl font-semibold mb-4">Welcome to RUNO</h1>
    <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
      We're so glad you're here. Let's create a profile that truly represents who you are and what you're looking for.
    </p>
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-sm text-muted-foreground">
      <Sparkles className="w-4 h-4 text-primary" />
      Takes about 5 minutes
    </div>
  </div>
);

const BasicInfoStep = ({ data, updateData }: { data: OnboardingData; updateData: (updates: Partial<OnboardingData>) => void }) => {
  const genderOptions = [
    { value: "male", label: "Male" }, { value: "female", label: "Female" },
    { value: "non-binary", label: "Non-binary" }, { value: "prefer-not-to-say", label: "Prefer not to say" },
  ];

  return (
    <Card variant="glass" className="p-8 backdrop-blur-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-terracotta-light flex items-center justify-center">
          <User className="w-5 h-5 text-terracotta" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold">About You</h2>
          <p className="text-sm text-muted-foreground">Let's start with the basics</p>
        </div>
      </div>
      <div className="space-y-5">
        <div>
          <label className="text-sm font-medium mb-2 block">First Name</label>
          <Input placeholder="Your first name" value={data.firstName}
            onChange={(e) => updateData({ firstName: e.target.value })}
            className="h-12 rounded-xl bg-background/50 border-border/50 focus:border-primary/30" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Age</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input type="number" placeholder="Age" value={data.age}
                onChange={(e) => updateData({ age: e.target.value })}
                className="h-12 rounded-xl pl-10 bg-background/50 border-border/50 focus:border-primary/30" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="City" value={data.location}
                onChange={(e) => updateData({ location: e.target.value })}
                className="h-12 rounded-xl pl-10 bg-background/50 border-border/50 focus:border-primary/30" />
            </div>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">Gender</label>
          <div className="grid grid-cols-2 gap-2">
            {genderOptions.map((option) => (
              <button key={option.value} type="button"
                onClick={() => updateData({ gender: option.value as Gender })}
                className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all duration-300 ${
                  data.gender === option.value
                    ? "border-primary bg-primary/5 shadow-soft"
                    : "border-border/50 hover:border-primary/30"
                }`}>
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

const LifeStageStep = ({ data, updateData }: { data: OnboardingData; updateData: (updates: Partial<OnboardingData>) => void }) => {
  const stages = [
    { value: "widow", label: "Widow", icon: "💔" },
    { value: "widower", label: "Widower", icon: "💔" },
    { value: "divorced", label: "Divorced", icon: "🌱" },
    { value: "single-parent", label: "Single Parent", icon: "👨‍👧" },
  ];

  return (
    <Card variant="glass" className="p-8 backdrop-blur-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-sage-light flex items-center justify-center">
          <Users className="w-5 h-5 text-sage" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold">Your Journey</h2>
          <p className="text-sm text-muted-foreground">Help us understand your story</p>
        </div>
      </div>
      <p className="text-muted-foreground mb-6">Which best describes your current life stage?</p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        {stages.map((stage) => (
          <button key={stage.value}
            onClick={() => updateData({ lifeStage: stage.value as LifeStage })}
            className={`p-4 rounded-2xl border-2 text-left transition-all duration-300 ${
              data.lifeStage === stage.value
                ? "border-primary bg-primary/5 shadow-soft"
                : "border-border/50 hover:border-primary/30"
            }`}>
            <span className="text-2xl mb-2 block">{stage.icon}</span>
            <span className="font-medium">{stage.label}</span>
          </button>
        ))}
      </div>
      <div className="border-t border-border/50 pt-6">
        <p className="text-sm text-muted-foreground mb-4">Do you have children?</p>
        <div className="flex gap-3">
          {[{ value: true, label: "Yes" }, { value: false, label: "No" }].map((option) => (
            <button key={String(option.value)}
              onClick={() => updateData({ hasChildren: option.value })}
              className={`flex-1 py-3 rounded-xl border-2 font-medium transition-all duration-300 ${
                data.hasChildren === option.value
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border/50 hover:border-primary/30"
              }`}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
};

const LookingForStep = ({ data, updateData }: { data: OnboardingData; updateData: (updates: Partial<OnboardingData>) => void }) => {
  const options = [
    { value: "relationship", label: "A Relationship", description: "Looking for a meaningful romantic connection", icon: "❤️" },
    { value: "friendship", label: "Friendship First", description: "Building genuine friendships that may grow", icon: "🤝" },
    { value: "both", label: "Open to Both", description: "Let's see where the connection leads", icon: "✨" },
  ];

  return (
    <Card variant="glass" className="p-8 backdrop-blur-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blush-light flex items-center justify-center">
          <Heart className="w-5 h-5 text-blush" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold">What Are You Looking For?</h2>
          <p className="text-sm text-muted-foreground">No pressure, be honest</p>
        </div>
      </div>
      <div className="space-y-3">
        {options.map((option) => (
          <button key={option.value}
            onClick={() => updateData({ lookingFor: option.value as LookingFor })}
            className={`w-full p-4 rounded-2xl border-2 text-left transition-all duration-300 flex items-start gap-4 ${
              data.lookingFor === option.value
                ? "border-primary bg-primary/5 shadow-soft"
                : "border-border/50 hover:border-primary/30"
            }`}>
            <span className="text-2xl">{option.icon}</span>
            <div>
              <span className="font-medium block">{option.label}</span>
              <span className="text-sm text-muted-foreground">{option.description}</span>
            </div>
            {data.lookingFor === option.value && (
              <CheckCircle2 className="w-5 h-5 text-primary ml-auto flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
    </Card>
  );
};

const DatingPrefsStep = ({ data, updateData }: { data: OnboardingData; updateData: (updates: Partial<OnboardingData>) => void }) => {
  const interestedOptions = [
    { value: "male", label: "Men", icon: "👨" },
    { value: "female", label: "Women", icon: "👩" },
  ];

  return (
    <Card variant="glass" className="p-8 backdrop-blur-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blush-light flex items-center justify-center">
          <Heart className="w-5 h-5 text-blush" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold">Dating Preferences</h2>
          <p className="text-sm text-muted-foreground">Help us find the right matches for you</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-sm font-medium mb-3 block">I'm interested in</label>
          <div className="grid grid-cols-2 gap-3">
            {interestedOptions.map((option) => (
              <button key={option.value}
                onClick={() => updateData({ interestedIn: option.value as InterestedIn })}
                className={`p-4 rounded-2xl border-2 text-center transition-all duration-300 ${
                  data.interestedIn === option.value
                    ? "border-primary bg-primary/5 shadow-soft"
                    : "border-border/50 hover:border-primary/30"
                }`}>
                <span className="text-2xl mb-2 block">{option.icon}</span>
                <span className="font-medium">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border/50 pt-6">
          <label className="text-sm font-medium mb-1 block">Age Range</label>
          <p className="text-sm text-muted-foreground mb-4">
            Show me people aged <span className="font-semibold text-foreground">{data.minAgePref}</span> to <span className="font-semibold text-foreground">{data.maxAgePref}</span>
          </p>
          <div className="space-y-4 px-1">
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>Min: {data.minAgePref}</span>
              </div>
              <Slider
                value={[data.minAgePref]}
                onValueChange={([val]) => updateData({ minAgePref: Math.min(val, data.maxAgePref - 1) })}
                min={35} max={59} step={1}
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>Max: {data.maxAgePref}</span>
              </div>
              <Slider
                value={[data.maxAgePref]}
                onValueChange={([val]) => updateData({ maxAgePref: Math.max(val, data.minAgePref + 1) })}
                min={36} max={60} step={1}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

const BioStep = ({ data, updateData }: { data: OnboardingData; updateData: (updates: Partial<OnboardingData>) => void }) => (
  <Card variant="glass" className="p-8 backdrop-blur-xl">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-gold-light flex items-center justify-center">
        <PenLine className="w-5 h-5 text-gold" />
      </div>
      <div>
        <h2 className="font-serif text-2xl font-semibold">About Me</h2>
        <p className="text-sm text-muted-foreground">Share a bit about who you are</p>
      </div>
    </div>
    <Textarea
      placeholder="Write a short bio about yourself... What makes you unique? What are you passionate about? What's your story?"
      value={data.bio}
      onChange={(e) => updateData({ bio: e.target.value.slice(0, 500) })}
      className="min-h-[180px] rounded-xl bg-background/50 border-border/50 focus:border-primary/30 resize-none text-base leading-relaxed"
    />
    <p className="mt-3 text-xs text-muted-foreground text-right">
      {data.bio.length}/500 characters
    </p>
  </Card>
);

const InterestsStep = ({ data, toggleInterest, allInterests }: { 
  data: OnboardingData; toggleInterest: (interest: string) => void; allInterests: string[];
}) => (
  <Card variant="glass" className="p-8 backdrop-blur-xl">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-gold-light flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-gold" />
      </div>
      <div>
        <h2 className="font-serif text-2xl font-semibold">Your Interests</h2>
        <p className="text-sm text-muted-foreground">Select at least 3 things you love</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-2">
      {allInterests.map((interest) => (
        <button key={interest} onClick={() => toggleInterest(interest)}
          className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all duration-300 ${
            data.interests.includes(interest)
              ? "border-primary bg-primary text-primary-foreground shadow-soft"
              : "border-border/50 hover:border-primary/30"
          }`}>
          {interest}
        </button>
      ))}
    </div>
    {data.interests.length > 0 && (
      <p className="mt-6 text-sm text-muted-foreground text-center">
        {data.interests.length} selected
      </p>
    )}
  </Card>
);

const PhotosStep = ({ photos, uploading, onSelect }: { 
  photos: string[]; uploading: number | null; onSelect: (index: number) => void;
}) => (
  <Card variant="glass" className="p-8 backdrop-blur-xl">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-terracotta-light flex items-center justify-center">
        <Camera className="w-5 h-5 text-terracotta" />
      </div>
      <div>
        <h2 className="font-serif text-2xl font-semibold">Add Photos</h2>
        <p className="text-sm text-muted-foreground">Show your genuine self</p>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-3">
      {[...Array(6)].map((_, i) => (
        <button key={i}
          onClick={() => onSelect(i)}
          disabled={uploading !== null}
          className={`aspect-square rounded-2xl border-2 overflow-hidden flex items-center justify-center transition-all duration-300 hover:border-primary hover:bg-primary/5 relative ${
            photos[i] ? "border-primary" : i === 0 ? "border-primary border-dashed bg-primary/5" : "border-border/50 border-dashed"
          }`}>
          {uploading === i ? (
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          ) : photos[i] ? (
            <img src={photos[i]} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-1">
              {i === 0 ? (
                <Image className="w-6 h-6 text-primary" />
              ) : (
                <Camera className="w-5 h-5 text-muted-foreground" />
              )}
              {i === 0 && <span className="text-[10px] text-primary font-medium">Main</span>}
            </div>
          )}
        </button>
      ))}
    </div>
    <p className="mt-6 text-sm text-muted-foreground text-center">
      Tap to upload photos. Clear face photos work best!
    </p>
  </Card>
);

export default OnboardingPage;
