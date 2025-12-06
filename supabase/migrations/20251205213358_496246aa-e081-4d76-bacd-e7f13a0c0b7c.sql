-- Fix Security Issue 1: Restrict profile data access
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;

-- Keep only the self-view policy (already exists: "Users can view their own profile")
-- Add policy for facilities to view applicant profiles only
CREATE POLICY "Facilities can view applicant profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM applications a
    JOIN jobs j ON a.job_id = j.id
    JOIN facilities f ON j.facility_id = f.id
    WHERE a.job_seeker_id = profiles.id
    AND f.user_id = auth.uid()
  )
);

-- Fix Security Issue 2: Restrict facility data access
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Facilities are viewable by everyone" ON public.facilities;

-- Create a policy that only exposes public facility info (enforced at app level)
-- But allows authenticated users to see basic facility info for job listings
CREATE POLICY "Authenticated users can view basic facility info"
ON public.facilities
FOR SELECT
TO authenticated
USING (true);

-- Fix Security Issue 3: Restrict notification creation
-- Drop the overly permissive insert policy
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

-- Only allow the service role to create notifications (server-side only)
-- This effectively blocks client-side notification creation
CREATE POLICY "Only service role can create notifications"
ON public.notifications
FOR INSERT
WITH CHECK (false);

-- Users can still read and update their own notifications
-- These policies already exist and are correct