import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Briefcase, Users, FileText, TrendingUp, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Application } from '@/types';

export default function FacilityDashboard() {
  const navigate = useNavigate();
  const { user, profile, facility, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({ jobs: 0, applicants: 0, pending: 0 });
  const [recentApplicants, setRecentApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'facility')) {
      navigate('/');
    }
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!facility) return;

      // Get jobs count
      const { count: jobsCount } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('facility_id', facility.id);

      // Get applications - only fetch necessary fields
      const { data: applications } = await supabase
        .from('applications')
        .select(`*, job:jobs!inner(id, title, facility_id), job_seeker:profiles(id, name, specialty, years_of_experience)`)
        .eq('job.facility_id', facility.id)
        .order('created_at', { ascending: false })
        .limit(5);

      const totalApplicants = applications?.length || 0;
      const pendingCount = applications?.filter(a => a.status === 'submitted' || a.status === 'under_review').length || 0;

      setStats({
        jobs: jobsCount || 0,
        applicants: totalApplicants,
        pending: pendingCount
      });
      setRecentApplicants((applications as Application[]) || []);
      setLoading(false);
    };

    fetchData();
  }, [facility]);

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Welcome, {facility?.facility_name}
            </h1>
            <p className="text-muted-foreground">Manage your job postings and applicants</p>
          </div>
          <Button asChild>
            <Link to="/facility/jobs/new"><Plus className="h-4 w-4 mr-2" />Post New Job</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-border/50 shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Briefcase className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats.jobs}</p>
                  <p className="text-sm text-muted-foreground">Active Jobs</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50 shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats.applicants}</p>
                  <p className="text-sm text-muted-foreground">Total Applicants</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50 shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stats.pending}</p>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Applicants */}
        <Card className="border-border/50 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display">Recent Applicants</CardTitle>
            <Button variant="ghost" asChild><Link to="/facility/applicants">View All</Link></Button>
          </CardHeader>
          <CardContent>
            {recentApplicants.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No applicants yet</p>
            ) : (
              <div className="space-y-4">
                {recentApplicants.map((app) => (
                  <div key={app.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-medium text-foreground">{app.job_seeker?.name}</p>
                      <p className="text-sm text-muted-foreground">{app.job?.title}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}