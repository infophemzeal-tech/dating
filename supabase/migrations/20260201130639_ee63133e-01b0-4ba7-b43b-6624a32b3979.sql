-- Create enum for interaction types
CREATE TYPE public.interaction_type AS ENUM ('like', 'super_like', 'pass');

-- Create user interactions table
CREATE TABLE public.user_interactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  target_user_id UUID NOT NULL,
  interaction_type public.interaction_type NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, target_user_id)
);

-- Enable RLS
ALTER TABLE public.user_interactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own interactions
CREATE POLICY "Users can view their own interactions"
ON public.user_interactions
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own interactions
CREATE POLICY "Users can create their own interactions"
ON public.user_interactions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own interactions
CREATE POLICY "Users can update their own interactions"
ON public.user_interactions
FOR UPDATE
USING (auth.uid() = user_id);

-- Add index for faster lookups
CREATE INDEX idx_user_interactions_user_id ON public.user_interactions(user_id);
CREATE INDEX idx_user_interactions_target ON public.user_interactions(target_user_id);