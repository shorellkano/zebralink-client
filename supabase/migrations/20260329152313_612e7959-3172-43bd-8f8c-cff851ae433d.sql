
-- Remove the open INSERT policy on leads
DROP POLICY IF EXISTS "Anyone can insert leads" ON public.leads;

-- Only the edge function (using service role) can insert leads now
-- No public INSERT policy needed since the edge function uses service role key
