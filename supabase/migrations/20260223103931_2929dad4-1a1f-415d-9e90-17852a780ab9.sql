
-- Create matches table for mutual likes
CREATE TABLE public.matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id_1 UUID NOT NULL,
  user_id_2 UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id_1, user_id_2)
);

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own matches"
ON public.matches FOR SELECT
USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- Function to check for mutual likes and create match
CREATE OR REPLACE FUNCTION public.check_mutual_match()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  mutual_exists BOOLEAN;
  uid1 UUID;
  uid2 UUID;
BEGIN
  IF NEW.interaction_type NOT IN ('like', 'super_like') THEN
    RETURN NEW;
  END IF;

  SELECT EXISTS(
    SELECT 1 FROM user_interactions
    WHERE user_id = NEW.target_user_id
    AND target_user_id = NEW.user_id
    AND interaction_type IN ('like', 'super_like')
  ) INTO mutual_exists;

  IF mutual_exists THEN
    -- Order UUIDs to prevent duplicates
    IF NEW.user_id < NEW.target_user_id THEN
      uid1 := NEW.user_id;
      uid2 := NEW.target_user_id;
    ELSE
      uid1 := NEW.target_user_id;
      uid2 := NEW.user_id;
    END IF;

    INSERT INTO public.matches (user_id_1, user_id_2)
    VALUES (uid1, uid2)
    ON CONFLICT (user_id_1, user_id_2) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_interaction_check_match
AFTER INSERT OR UPDATE ON public.user_interactions
FOR EACH ROW
EXECUTE FUNCTION public.check_mutual_match();

-- Create avatars storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
