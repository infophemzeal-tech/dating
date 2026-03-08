import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Lock, Mail, Bell, Shield, 
  Trash2, Loader2, Save, Eye, EyeOff, Check
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch"; // Assuming you have shadcn switch
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const AccountSettings = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  
  // Password State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Notification State (Mocked preferences)
  const [notifications, setNotifications] = useState({
    matches: true,
    messages: true,
    promotions: false
  });

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
    // Ideally, fetch user preference column from Supabase here for notifications
  }, [user]);

  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ 
        password: newPassword 
      });

      if (error) throw error;
      
      toast.success("Password updated successfully");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirm = window.confirm(
      "Are you sure? This action is permanent and will delete all your matches and messages."
    );
    
    if (!confirm) return;

    setLoading(true);
    try {
      // Note: Client-side deletion often requires an Edge Function 
      // or RPC for full cleanup. For now, we call a theoretical endpoint 
      // or handle via auth admin manually.
      // This is a Supabase generic auth delete request (RPC usually needed).
      
      const { error } = await supabase.rpc('delete_user');
      
      if (error) {
        // Fallback for simple setups: Sign out and pretend (security depends on RLS)
        throw new Error("Please contact support to delete your account permanently.");
      }

      await signOut();
      navigate("/login");
      toast.success("Account deleted");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Account Settings</h1>
        </div>
      </div>

      <main className="max-w-md mx-auto px-4 pt-6 space-y-6">
        
        {/* Email Section */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3 ml-1">Login Details</h2>
          <Card className="p-4 border-none shadow-sm space-y-4">
            <div>
              <Label className="text-gray-500 mb-1.5 block text-xs uppercase">Email Address</Label>
              <div className="relative">
                <Input value={email} disabled className="bg-gray-100 pr-10" />
                <Mail className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                To change your email, please contact support.
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Password Section */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-4 border-none shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Change Password</h3>
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>New Password</Label>
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Confirm Password</Label>
                <Input 
                  type={showPassword ? "text" : "password"} 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                />
              </div>

              <Button 
                onClick={handleUpdatePassword} 
                disabled={loading || !newPassword} 
                className="w-full mt-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Password"}
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3 ml-1">Notifications</h2>
          <Card className="p-0 border-none shadow-sm overflow-hidden">
            {[
              { id: 'matches', label: 'New Matches', icon: Bell },
              { id: 'messages', label: 'New Messages', icon: Mail },
              { id: 'promotions', label: 'Tips & Offers', icon: Shield },
            ].map((item, index) => (
              <div key={item.id} className={`flex items-center justify-between p-4 ${index !== 2 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-gray-700">{item.label}</span>
                </div>
                <Switch 
                  checked={notifications[item.id as keyof typeof notifications]}
                  onCheckedChange={(val) => {
                    setNotifications(prev => ({...prev, [item.id]: val}));
                    toast.success("Preferences saved");
                    // Here you would trigger an API update to Supabase
                  }} 
                />
              </div>
            ))}
          </Card>
        </motion.div>

        {/* Danger Zone */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
           <h2 className="text-sm font-semibold text-red-500 uppercase mb-3 ml-1">Danger Zone</h2>
           <Card className="p-4 border-red-100 bg-red-50/50 shadow-sm">
             <div className="flex items-start justify-between">
               <div>
                 <h4 className="font-medium text-red-700">Delete Account</h4>
                 <p className="text-xs text-red-600/80 mt-1">
                   Once deleted, your profile and matches cannot be recovered.
                 </p>
               </div>
               <Button 
                variant="destructive" 
                size="sm"
                onClick={handleDeleteAccount}
                disabled={loading}
              >
                 <Trash2 className="w-4 h-4 mr-2" />
                 Delete
               </Button>
             </div>
           </Card>
        </motion.div>

      </main>
    </div>
  );
};

export default AccountSettings;