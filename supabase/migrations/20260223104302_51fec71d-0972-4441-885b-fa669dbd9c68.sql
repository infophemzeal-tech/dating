
-- Drop the foreign key constraint so we can have seed profiles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;
