
-- Add gender and preference columns to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS gender TEXT DEFAULT 'male',
  ADD COLUMN IF NOT EXISTS interested_in TEXT DEFAULT 'female',
  ADD COLUMN IF NOT EXISTS min_age_pref INTEGER DEFAULT 35,
  ADD COLUMN IF NOT EXISTS max_age_pref INTEGER DEFAULT 60;

-- Update all existing seed profiles to have age >= 35
UPDATE public.profiles SET age = 35 WHERE age IS NOT NULL AND age < 35;

-- Set default age to 35 for null ages
UPDATE public.profiles SET age = 35 WHERE age IS NULL;

-- Assign genders to existing seed profiles (roughly half male, half female)
UPDATE public.profiles SET gender = 'female' WHERE display_name IN (
  'Amara', 'Ngozi', 'Adaeze', 'Nneka', 'Chidinma', 'Yetunde', 'Folake',
  'Aisha', 'Halima', 'Nana', 'Abena', 'Amina', 'Fatima', 'Zainab', 'Wanjiku'
);
UPDATE public.profiles SET gender = 'male' WHERE display_name IN (
  'Kwame', 'Emeka', 'Obinna', 'Tunde', 'Femi', 'Kofi', 'Segun',
  'Chidi', 'Uche', 'Kelechi', 'Jide', 'Dayo', 'Musa', 'Ibrahim', 'Chukwuemeka'
);
