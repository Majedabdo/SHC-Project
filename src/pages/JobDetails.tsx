import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Building2, MapPin, Clock, Banknote, Calendar,
  Briefcase, Share2, Bookmark, BookmarkCheck, CheckCircle2, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Job, Application } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [existingApplication, setExistingApplication] = useState<Application | null>(null);
  const [applying, setApplying] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) return;

      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          facility:facilities(id, facility_name, facility_type, city, region, logo_url)
        `)
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching job:', error);
        toast({
          title: 'Error',
          description: 'Job not found',
          variant: 'destructive'
        });
        navigate('/jobs');
      } else {
        setJob(data as Job);
      }
      setLoading(false);
    };

    fetchJob();
  }, [id, navigate, toast]);

  // Check if user has saved/applied
  useEffect(() => {
    const checkUserStatus = async () => {
      if (!user || !id) return;

      // Check saved
      const { data: savedData } = await supabase
        .from('saved_jobs')
        .select('id')
        .eq('job_seeker_id', user.id)
        .eq('job_id', id)
        .maybeSingle();

      setIsSaved(!!savedData);

      // Check application
      const { data: appData } = await supabase
        .from('applications')
        .select('*')
        .eq('job_seeker_id', user.id)
        .eq('job_id', id)
        .maybeSingle();

      if (appData) {
        setHasApplied(true);
        setExistingApplication(appData as Application);
      }
    };

    checkUserStatus();
  }, [user, id]);

  const handleSave = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (isSaved) {
      await supabase
        .from('saved_jobs')
        .delete()
        .eq('job_seeker_id', user.id)
        .eq('job_id', id);
      setIsSaved(false);
      toast({ title: 'Job removed from saved' });
    } else {
      await supabase
        .from('saved_jobs')
        .insert({ job_seeker_id: user.id, job_id: id });
      setIsSaved(true);
      toast({ title: 'Job saved!' });
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (profile?.role === 'facility') {
      toast({
        title: 'Cannot apply',
        description: 'Facility accounts cannot apply for jobs',
        variant: 'destructive'
      });
      return;
    }

    setApplying(true);

    const { error } = await supabase
      .from('applications')
      .insert({
        job_id: id,
        job_seeker_id: user.id,
        notes: notes || null,
        status: 'submitted'
      });

    if (error) {
      toast({
        title: 'Application failed',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      setHasApplied(true);
      setShowApplyForm(false);
      toast({
        title: 'Application submitted!',
        description: 'The facility will review your application soon.'
      });

      // Notification will be created server-side via database trigger
    }

    setApplying(false);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: 'Link copied to clipboard!' });
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Competitive salary';
    if (min && max) return `SAR ${min.toLocaleString()} - ${max.toLocaleString()} / month`;
    if (min) return `From SAR ${min.toLocaleString()} / month`;
    return `Up to SAR ${max?.toLocaleString()} / month`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Job not found</h1>
          <Button asChild className="mt-4">
            <Link to="/jobs">Back to Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container py-8">
        {/* Back button */}
        <Link 
          to="/jobs"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to jobs
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <Card className="border-border/50 shadow-card">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0">
                    {job.facility?.logo_url ? (
                      <img 
                        src={job.facility.logo_url} 
                        alt={job.facility.facility_name}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h1 className="font-display text-2xl font-bold text-foreground mb-1">
                      {job.title}
                    </h1>
                    <p className="text-lg text-muted-foreground mb-3">
                      {job.facility?.facility_name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="bg-accent text-accent-foreground">
                        {job.specialty}
                      </Badge>
                      <Badge variant="outline">
                        {job.job_type === 'full_time' ? 'Full Time' : job.job_type === 'part_time' ? 'Part Time' : 'Locum'}
                      </Badge>
                      <Badge variant="outline" className={job.sector === 'government' ? 'text-success border-success/50' : ''}>
                        {job.sector === 'government' ? 'Government' : 'Private'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Quick info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{job.city}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Banknote className="h-4 w-4" />
                    <span>{formatSalary(job.salary_min, job.salary_max)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{job.shift_type ? job.shift_type.charAt(0).toUpperCase() + job.shift_type.slice(1) : 'Flexible'} shift</span>
                  </div>
                  {job.closes_at && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Closes {new Date(job.closes_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Description */}
            {job.description && (
              <Card className="border-border/50 shadow-card">
                <CardHeader>
                  <CardTitle className="font-display">Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                    {job.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Requirements */}
            {job.requirements && (
              <Card className="border-border/50 shadow-card">
                <CardHeader>
                  <CardTitle className="font-display">Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                    {job.requirements}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Benefits */}
            {job.benefits && (
              <Card className="border-border/50 shadow-card">
                <CardHeader>
                  <CardTitle className="font-display">Benefits</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                    {job.benefits}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <Card className="border-border/50 shadow-card sticky top-24">
              <CardContent className="p-6">
                {hasApplied ? (
                  <div className="text-center py-4">
                    <CheckCircle2 className="h-12 w-12 text-success mx-auto mb-3" />
                    <h3 className="font-semibold text-foreground mb-1">Already Applied</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Status: {existingApplication?.status.replace('_', ' ')}
                    </p>
                    <Button variant="outline" asChild className="w-full">
                      <Link to="/applications">View Applications</Link>
                    </Button>
                  </div>
                ) : showApplyForm ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="notes">Cover Note (Optional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="Introduce yourself and explain why you're a great fit..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => setShowApplyForm(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        className="flex-1"
                        onClick={handleApply}
                        disabled={applying}
                      >
                        {applying ? 'Submitting...' : 'Submit Application'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Button 
                      size="lg" 
                      className="w-full mb-3"
                      onClick={() => user ? setShowApplyForm(true) : navigate('/auth')}
                    >
                      <Briefcase className="h-5 w-5 mr-2" />
                      Apply Now
                    </Button>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={handleSave}
                      >
                        {isSaved ? (
                          <><BookmarkCheck className="h-4 w-4 mr-2 fill-primary" /> Saved</>
                        ) : (
                          <><Bookmark className="h-4 w-4 mr-2" /> Save</>
                        )}
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={handleShare}>
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Facility info */}
            {job.facility && (
              <Card className="border-border/50 shadow-card">
                <CardHeader>
                  <CardTitle className="font-display text-lg">About the Facility</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{job.facility.facility_name}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {job.facility.facility_type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{job.facility.city}{job.facility.region ? `, ${job.facility.region}` : ''}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}