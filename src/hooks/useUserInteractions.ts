import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type InteractionType = "like" | "super_like" | "pass";

export const useUserInteractions = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const recordInteraction = async (
    targetUserId: string,
    interactionType: InteractionType
  ): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Sign in required",
          description: "Please sign in to interact with profiles.",
          variant: "destructive",
        });
        return false;
      }

      const { error } = await supabase
        .from("user_interactions")
        .upsert({
          user_id: user.id,
          target_user_id: targetUserId,
          interaction_type: interactionType,
        }, {
          onConflict: "user_id,target_user_id",
        });

      if (error) throw error;

      const messages = {
        like: "Profile liked! 💖",
        super_like: "Super Like sent! 🔥",
        pass: "Profile passed",
      };

      toast({
        title: messages[interactionType],
        description: interactionType === "super_like" 
          ? "They'll see you really stand out!" 
          : undefined,
      });

      return true;
    } catch (error: any) {
      console.error("Interaction error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to record interaction.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    recordInteraction,
    isLoading,
  };
};
