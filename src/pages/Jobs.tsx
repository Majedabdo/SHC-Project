import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Briefcase, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { JobCard } from '@/components/JobCard';
import { SearchFilters } from '@/components/SearchFilters';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Job, JobFilters, SavedJob } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function Jobs() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<JobFilters>({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || undefined,
    specialty: searchParams.get('specialty') || undefined,
    job_type: searchParams.get('job_type') as any || undefined,
    sector: searchParams.get('sector') as any || undefined,
  });

  // Redirect facility users
  useEffect(() => {
    if (!authLoading && profile?.role === 'facility') {
      navigate('/facility/dashboard');
    }
  }, [profile, authLoading, navigate]);

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      
      let query = supabase
        .from('jobs')
        .select(`
          *,
          facility:facilities(id, facility_name, facility_type, city, region, logo_url)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters.city) {
        query = query.eq('city', filters.city);
      }
      if (filters.specialty) {
        query = query.eq('specialty', filters.specialty);
      }
      if (filters.job_type) {
        query = query.eq('job_type', filters.job_type);
      }
      if (filters.sector) {
        query = query.eq('sector', filters.sector);
      }
      if (filters.salary_min) {
        query = query.gte('salary_max', filters.salary_min);
      }
      if (filters.salary_max) {
        query = query.lte('salary_min', filters.salary_max);
      }
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,specialty.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching jobs:', error);
        toast({
          title: 'Error',
          description: 'Failed to load jobs. Please try again.',
          variant: 'destructive'
        });
      } else {
        setJobs(data as Job[]);
      }
      
      setLoading(false);
    };

    fetchJobs();
  }, [filters, toast]);

  // Fetch saved jobs
  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('job_seeker_id', user.id);

      if (!error && data) {
        setSavedJobIds(new Set(data.map(s => s.job_id)));
      }
    };

    fetchSavedJobs();
  }, [user]);

  const handleSaveJob = async (jobId: string) => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const isSaved = savedJobIds.has(jobId);

    if (isSaved) {
      const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('job_seeker_id', user.id)
        .eq('job_id', jobId);

      if (!error) {
        setSavedJobIds(prev => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
        toast({ title: 'Job removed from saved' });
      }
    } else {
      const { error } = await supabase
        .from('saved_jobs')
        .insert({ job_seeker_id: user.id, job_id: jobId });

      if (!error) {
        setSavedJobIds(prev => new Set(prev).add(jobId));
        toast({ title: 'Job saved!' });
      }
    }
  };

  const handleJobClick = (jobId: string) => {
    navigate(`/jobs/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Find Healthcare Jobs
          </h1>
          <p className="text-muted-foreground">
            Discover opportunities at leading healthcare facilities across Saudi Arabia
          </p>
        </div>

        {/* Search & Filters */}
        <SearchFilters 
          filters={filters} 
          onFiltersChange={setFilters}
          className="mb-8"
        />

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No jobs found</h2>
            <p className="text-muted-foreground">
              Try adjusting your filters or search terms
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {jobs.length} job{jobs.length !== 1 ? 's' : ''} found
            </p>
            <div className="grid gap-4">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={savedJobIds.has(job.id)}
                  onSave={() => handleSaveJob(job.id)}
                  onClick={() => handleJobClick(job.id)}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}