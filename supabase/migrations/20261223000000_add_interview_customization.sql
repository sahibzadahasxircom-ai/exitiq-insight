-- Interview conversation page customization
ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS interview_accent_color text,
  ADD COLUMN IF NOT EXISTS interview_bg_style text DEFAULT 'light',
  ADD COLUMN IF NOT EXISTS interview_bubble_color text;
