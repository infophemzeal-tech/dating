import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, User } from "lucide-react";
import RuNoLogo from "@/components/RuNoLogo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

type View = "login" | "signup" | "forgot";

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  // Redirect authenticated users
  useEffect(() => {
    if (!authLoading && user) {
      checkProfileAndRedirect(user.id);
    }
  }, [user, authLoading, navigate]);

  // Helper to check profile completion
  const checkProfileAndRedirect = async (userId: string) => {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, gender, age")
      .eq("user_id", userId)
      .maybeSingle();

    // If key details are missing, send to onboarding. Otherwise, discover.
    if (!profile?.display_name || !profile?.gender || !profile?.age) {
      navigate("/onboarding", { replace: true });
    } else {
      navigate("/discover", { replace: true });
    }
  };

  const initialView = searchParams.get("view") === "signup" ? "signup" : "login";
  const [view, setView] = useState<View>(initialView);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      setLoading(false);
      toast.error(error.message);
    } else {
      toast.success("Welcome back!");
      // Allow the user object to update in context before full redirect check,
      // but run the immediate check here to be fast.
      if (data.user) {
        await checkProfileAndRedirect(data.user.id);
      }
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    // 1. Create Auth User
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });

    if (authError) {
      setLoading(false);
      toast.error(authError.message);
      return;
    }

    // 2. CRITICAL FIX: Create the Profile Row explicitly
    // This ensures the user exists in the 'profiles' table for others to see.
    if (authData.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          user_id: authData.user.id,
          display_name: fullName,
          // Initialize other fields as null or defaults so Onboarding can fill them
          email: email, 
          avatar_url: "",
          bio: "",
          // Age/Gender will be set in /onboarding
        });

      if (profileError) {
        console.error("Error creating profile:", profileError);
        // Note: We continue anyway, because the user is technically signed up 
        // and we might be able to fix the profile on the Onboarding screen.
      }
    }

    setLoading(false);
    toast.success("Account created successfully!");
    navigate("/onboarding");
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setResetSent(true);
      toast.success("Password reset link sent to your email!");
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setFullName("");
    setResetSent(false);
  };

  const switchView = (newView: View) => {
    resetForm();
    setView(newView);
  };

  return (
    <div className="min-h-screen bg-gradient-sunset relative overflow-hidden flex items-center justify-center p-4">
      {/* Animations Background */}
      <div className="absolute top-20 -left-20 w-72 h-72 bg-primary/5 animate-blob-morph animate-float-slow" />
      <div className="absolute bottom-20 -right-20 w-64 h-64 bg-accent/5 animate-blob-morph animate-float-delayed" />
      <div className="absolute inset-0 dot-pattern opacity-30" />

      {/* Back button */}
      <button
        onClick={() => view === "login" ? navigate("/") : switchView("login")}
        className="absolute top-6 left-6 z-20 w-10 h-10 rounded-full bg-background/50 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-background/80 transition-all shadow-sm"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="w-full max-w-md relative z-10">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-6">
            <RuNoLogo size="lg" showText={false} />
          </div>
          <h1 className="font-serif text-3xl font-semibold mb-2">
            {view === "login" && "Welcome back"}
            {view === "signup" && "Join RUNO"}
            {view === "forgot" && "Reset password"}
          </h1>
          <p className="text-muted-foreground">
            {view === "login" && "Sign in to continue your journey"}
            {view === "signup" && "Create your account to get started"}
            {view === "forgot" && "We'll send you a reset link"}
          </p>
        </motion.div>

        <motion.div
          key={`card-${view}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="glass" className="p-8 backdrop-blur-xl">
            {/* FORGOT PASSWORD VIEW */}
            {view === "forgot" && (
              resetSent ? (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto">
                    <Mail className="w-8 h-8 text-secondary" />
                  </div>
                  <p className="text-muted-foreground">
                    We've sent a password reset link to <strong className="text-foreground">{email}</strong>. Check your inbox.
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => switchView("login")}>
                    Back to Sign In
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input type="email" placeholder="you@example.com" value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-12 rounded-xl pl-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/30 transition-all"
                        required />
                    </div>
                  </div>
                  <Button type="submit" variant="hero" size="lg" className="w-full group" disabled={loading}>
                    {loading ? "Sending..." : "Send Reset Link"}
                    <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </form>
              )
            )}

            {/* LOGIN / SIGNUP VIEW */}
            {(view === "login" || view === "signup") && (
              <form onSubmit={view === "login" ? handleLogin : handleSignup} className="space-y-5">
                {/* Full Name only for Signup */}
                {view === "signup" && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}>
                    <label className="text-sm font-medium mb-2 block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Your full name" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-12 rounded-xl pl-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/30 transition-all"
                      />
                    </div>
                  </motion.div>
                )}

                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input 
                      type="email" 
                      placeholder="you@example.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl pl-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/30 transition-all"
                      required 
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl pl-11 pr-11 bg-background/50 border-border/50 focus:bg-background focus:border-primary/30 transition-all"
                      required 
                      minLength={6} 
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {view === "login" && (
                  <div className="text-right">
                    <button type="button" onClick={() => switchView("forgot")}
                      className="text-sm text-primary hover:underline transition-colors">
                      Forgot password?
                    </button>
                  </div>
                )}

                <Button type="submit" variant="hero" size="lg" className="w-full group" disabled={loading}>
                  {loading
                    ? <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                    : (
                      <>
                        {view === "login" ? "Sign In" : "Create Account"}
                        <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                      </>
                    )
                  }
                </Button>
              </form>
            )}
          </Card>
        </motion.div>

        {(view === "login" || view === "signup") && (
          <p className="text-center mt-8 text-sm text-muted-foreground">
            {view === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={() => switchView(view === "login" ? "signup" : "login")}
              className="text-primary font-semibold hover:underline transition-colors">
              {view === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

// Simple Loader Component helper if you don't have Lucide Loader imported in 'lucide-react' imports above
// Add `Loader2` to your imports: import { ..., Loader2 } from "lucide-react";
import { Loader2 } from "lucide-react";

export default LoginPage;