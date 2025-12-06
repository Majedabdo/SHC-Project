import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { JobCard } from '@/components/JobCard';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { SavedJob, Job } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function SavedJobs() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('saved_jobs')
        .select(`
          *,
          job:jobs(
            id, title, specialty, city, salary_min, salary_max, job_type, sector, shift_type, is_active, closes_at, created_at,
            facility:facilities(id, facility_name, facility_type, city, logo_url)
          )
        `)
        .eq('job_seeker_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setSavedJobs(data as SavedJob[]);
      }
      setLoading(false);
    };

    fetchSavedJobs();
  }, [user]);

  const handleUnsave = async (jobId: string) => {
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('job_seeker_id', user!.id)
      .eq('job_id', jobId);

    if (!error) {
      setSavedJobs(prev => prev.filter(s => s.job_id !== jobId));
      toast({ title: 'Job removed from saved' });
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Saved Jobs
          </h1>
          <p className="text-muted-foreground">
            Jobs you've saved for later
          </p>
        </div>

        {savedJobs.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No saved jobs</h2>
            <p className="text-muted-foreground mb-6">
              Save jobs you're interested in to view them later
            </p>
            <Button asChild>
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {savedJobs.map((saved) => (
              saved.job && (
                <JobCard
                  key={saved.id}
                  job={saved.job}
                  isSaved={true}
                  onSave={() => handleUnsave(saved.job_id)}
                  onClick={() => navigate(`/jobs/${saved.job_id}`)}
                />
              )
            ))}
          </div>
        )}
      </main>
    </div>
  );
}