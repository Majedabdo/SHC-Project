CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: application_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.application_status AS ENUM (
    'submitted',
    'under_review',
    'interview',
    'accepted',
    'rejected'
);


--
-- Name: facility_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.facility_type AS ENUM (
    'hospital',
    'clinic',
    'lab',
    'center'
);


--
-- Name: job_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.job_type AS ENUM (
    'full_time',
    'part_time',
    'locum'
);


--
-- Name: language_pref; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.language_pref AS ENUM (
    'ar',
    'en'
);


--
-- Name: sector_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sector_type AS ENUM (
    'government',
    'private'
);


--
-- Name: shift_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.shift_type AS ENUM (
    'morning',
    'evening',
    'rotation'
);


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_role AS ENUM (
    'job_seeker',
    'facility'
);


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'job_seeker')
  );
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.applications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_id uuid NOT NULL,
    job_seeker_id uuid NOT NULL,
    status public.application_status DEFAULT 'submitted'::public.application_status NOT NULL,
    notes text,
    notes_internal text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: facilities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.facilities (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    facility_name text NOT NULL,
    facility_type public.facility_type DEFAULT 'hospital'::public.facility_type NOT NULL,
    city text NOT NULL,
    region text,
    address text,
    logo_url text,
    hr_manager_name text,
    hr_manager_email text,
    hr_manager_phone text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    facility_id uuid NOT NULL,
    title text NOT NULL,
    specialty text NOT NULL,
    city text NOT NULL,
    salary_min integer,
    salary_max integer,
    job_type public.job_type DEFAULT 'full_time'::public.job_type NOT NULL,
    sector public.sector_type DEFAULT 'private'::public.sector_type NOT NULL,
    experience_required text,
    description text,
    requirements text,
    working_hours text,
    shift_type public.shift_type DEFAULT 'morning'::public.shift_type,
    benefits text,
    is_active boolean DEFAULT true,
    closes_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    body text,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    role public.user_role DEFAULT 'job_seeker'::public.user_role NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    qualification text,
    specialty text,
    years_of_experience integer DEFAULT 0,
    cv_url text,
    preferred_city text,
    preferred_job_type public.job_type,
    language public.language_pref DEFAULT 'en'::public.language_pref,
    is_phone_verified boolean DEFAULT false,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: saved_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_seeker_id uuid NOT NULL,
    job_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: applications applications_job_id_job_seeker_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_job_id_job_seeker_id_key UNIQUE (job_id, job_seeker_id);


--
-- Name: applications applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_pkey PRIMARY KEY (id);


--
-- Name: facilities facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: saved_jobs saved_jobs_job_seeker_id_job_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_job_seeker_id_job_id_key UNIQUE (job_seeker_id, job_id);


--
-- Name: saved_jobs saved_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_pkey PRIMARY KEY (id);


--
-- Name: idx_applications_job_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_applications_job_id ON public.applications USING btree (job_id);


--
-- Name: idx_applications_job_seeker_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_applications_job_seeker_id ON public.applications USING btree (job_seeker_id);


--
-- Name: idx_jobs_city; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_jobs_city ON public.jobs USING btree (city);


--
-- Name: idx_jobs_facility_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_jobs_facility_id ON public.jobs USING btree (facility_id);


--
-- Name: idx_jobs_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_jobs_is_active ON public.jobs USING btree (is_active);


--
-- Name: idx_jobs_specialty; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_jobs_specialty ON public.jobs USING btree (specialty);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: idx_saved_jobs_job_seeker_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_saved_jobs_job_seeker_id ON public.saved_jobs USING btree (job_seeker_id);


--
-- Name: applications update_applications_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: facilities update_facilities_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_facilities_updated_at BEFORE UPDATE ON public.facilities FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: jobs update_jobs_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: applications applications_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: applications applications_job_seeker_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_job_seeker_id_fkey FOREIGN KEY (job_seeker_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: facilities facilities_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: jobs jobs_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_job_seeker_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_job_seeker_id_fkey FOREIGN KEY (job_seeker_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: jobs Active jobs are viewable by everyone; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Active jobs are viewable by everyone" ON public.jobs FOR SELECT USING ((is_active = true));


--
-- Name: facilities Facilities are viewable by everyone; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Facilities are viewable by everyone" ON public.facilities FOR SELECT USING (true);


--
-- Name: facilities Facility owners can manage their facility; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Facility owners can manage their facility" ON public.facilities USING ((auth.uid() = user_id));


--
-- Name: jobs Facility owners can manage their jobs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Facility owners can manage their jobs" ON public.jobs USING ((EXISTS ( SELECT 1
   FROM public.facilities
  WHERE ((facilities.id = jobs.facility_id) AND (facilities.user_id = auth.uid())))));


--
-- Name: applications Facility owners can update applications for their jobs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Facility owners can update applications for their jobs" ON public.applications FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM (public.jobs
     JOIN public.facilities ON ((facilities.id = jobs.facility_id)))
  WHERE ((jobs.id = applications.job_id) AND (facilities.user_id = auth.uid())))));


--
-- Name: applications Facility owners can view applications for their jobs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Facility owners can view applications for their jobs" ON public.applications FOR SELECT USING ((EXISTS ( SELECT 1
   FROM (public.jobs
     JOIN public.facilities ON ((facilities.id = jobs.facility_id)))
  WHERE ((jobs.id = applications.job_id) AND (facilities.user_id = auth.uid())))));


--
-- Name: applications Job seekers can create applications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Job seekers can create applications" ON public.applications FOR INSERT WITH CHECK ((auth.uid() = job_seeker_id));


--
-- Name: applications Job seekers can view their own applications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Job seekers can view their own applications" ON public.applications FOR SELECT USING ((auth.uid() = job_seeker_id));


--
-- Name: profiles Public profiles are viewable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public profiles are viewable by authenticated users" ON public.profiles FOR SELECT TO authenticated USING (true);


--
-- Name: notifications System can create notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "System can create notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);


--
-- Name: profiles Users can insert their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = id));


--
-- Name: saved_jobs Users can manage their saved jobs; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can manage their saved jobs" ON public.saved_jobs USING ((auth.uid() = job_seeker_id));


--
-- Name: notifications Users can update their own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can update their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = id));


--
-- Name: notifications Users can view their own notifications; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: profiles Users can view their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: applications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

--
-- Name: facilities; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;

--
-- Name: jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


