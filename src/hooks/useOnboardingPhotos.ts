import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

export const useOnboardingPhotos = () => {
  const { user } = useAuth();
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState<number | null>(null);

  const uploadPhoto = async (file: File, index: number) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to upload photos.", variant: "destructive" });
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Please select an image under 5MB.", variant: "destructive" });
      return;
    }

    setUploading(index);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}_${index}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, {
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("avatars").getPublicUrl(fileName);
      const publicUrl = data.publicUrl;

      setPhotos((prev) => {
        const updated = [...prev];
        updated[index] = publicUrl;
        return updated;
      });

      // Set as avatar if it's the first photo
      if (index === 0) {
        await supabase
          .from("profiles")
          .update({ avatar_url: publicUrl })
          .eq("user_id", user.id);
      }

      toast({ title: "Photo uploaded!", description: "Your photo has been added." });
    } catch (error: any) {
      console.error("Upload error:", error);
      toast({ title: "Upload failed", description: error.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setUploading(null);
    }
  };

  const handleFileSelect = (index: number) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) uploadPhoto(file, index);
    };
    input.click();
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const updated = [...prev];
      updated[index] = "";
      return updated.filter(Boolean).concat(Array(6 - updated.filter(Boolean).length + (updated[index] ? 0 : 1)).fill("")).slice(0, 0);
    });
    // Simpler: just remove the specific index
    setPhotos((prev) => {
      const updated = [...prev];
      delete updated[index];
      return updated;
    });
  };

  return { photos, uploading, handleFileSelect, removePhoto };
};
