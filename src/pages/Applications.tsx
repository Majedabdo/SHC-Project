import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, Building2, MapPin, Calendar, Loader2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Application } from '@/types';

export default function Applications() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(
            id, title, specialty, city, job_type, sector,
            facility:facilities(id, facility_name, facility_type, city, logo_url)
          )
        `)
        .eq('job_seeker_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setApplications(data as Application[]);
      }
      setLoading(false);
    };

    fetchApplications();
  }, [user]);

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
            My Applications
          </h1>
          <p className="text-muted-foreground">
            Track the status of your job applications
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No applications yet</h2>
            <p className="text-muted-foreground mb-6">
              Start applying for jobs to track your applications here
            </p>
            <Button asChild>
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <Card 
                key={application.id} 
                className="border-border/50 shadow-card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/jobs/${application.job_id}`)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {/* Facility logo */}
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0">
                        {application.job?.facility?.logo_url ? (
                          <img 
                            src={application.job.facility.logo_url} 
                            alt={application.job.facility.facility_name}
                            className="w-full h-full rounded-xl object-cover"
                          />
                        ) : (
                          <Building2 className="w-7 h-7 text-primary" />
                        )}
                      </div>

                      <div>
                        <h3 className="font-display font-semibold text-foreground text-lg">
                          {application.job?.title}
                        </h3>
                        <p className="text-muted-foreground">
                          {application.job?.facility?.facility_name}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {application.job?.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Applied {new Date(application.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge status={application.status} />
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}