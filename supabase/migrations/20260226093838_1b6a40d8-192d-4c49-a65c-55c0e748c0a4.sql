CREATE TABLE public.nfc_reservations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.nfc_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert reservations" ON public.nfc_reservations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Only service role can read reservations" ON public.nfc_reservations
  FOR SELECT USING (false);