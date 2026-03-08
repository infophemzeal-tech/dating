CREATE POLICY "Users can delete their own interactions"
ON public.user_interactions
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);