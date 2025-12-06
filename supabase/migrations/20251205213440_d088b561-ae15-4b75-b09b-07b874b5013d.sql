-- Create a function to handle application notifications
CREATE OR REPLACE FUNCTION public.handle_new_application()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  job_title TEXT;
BEGIN
  -- Get the job title
  SELECT title INTO job_title FROM jobs WHERE id = NEW.job_id;
  
  -- Create notification for the job seeker
  INSERT INTO notifications (user_id, type, title, body)
  VALUES (
    NEW.job_seeker_id,
    'application_submitted',
    'Application Submitted',
    'Your application for ' || COALESCE(job_title, 'this job') || ' has been submitted successfully.'
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger to run on new application
DROP TRIGGER IF EXISTS on_application_created ON applications;
CREATE TRIGGER on_application_created
  AFTER INSERT ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_application();

-- Create a function to handle application status changes
CREATE OR REPLACE FUNCTION public.handle_application_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  job_title TEXT;
  status_message TEXT;
BEGIN
  -- Only trigger if status actually changed
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;
  
  -- Get the job title
  SELECT title INTO job_title FROM jobs WHERE id = NEW.job_id;
  
  -- Build status message
  CASE NEW.status
    WHEN 'under_review' THEN status_message := 'is now under review';
    WHEN 'interview' THEN status_message := 'has progressed to interview stage';
    WHEN 'accepted' THEN status_message := 'has been accepted! Congratulations!';
    WHEN 'rejected' THEN status_message := 'has not been successful';
    ELSE status_message := 'has been updated';
  END CASE;
  
  -- Create notification for the job seeker
  INSERT INTO notifications (user_id, type, title, body)
  VALUES (
    NEW.job_seeker_id,
    'application_status_changed',
    'Application Status Update',
    'Your application for ' || COALESCE(job_title, 'this job') || ' ' || status_message || '.'
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for status changes
DROP TRIGGER IF EXISTS on_application_status_changed ON applications;
CREATE TRIGGER on_application_status_changed
  AFTER UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_application_status_change();