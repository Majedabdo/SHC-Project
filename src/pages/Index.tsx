import { Link } from 'react-router-dom';
import { 
  Search, Briefcase, Building2, Users, ChevronRight, 
  Shield, Clock, TrendingUp, Heart, MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Index() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect logged-in users to their dashboard
  useEffect(() => {
    if (!loading && user && profile) {
      if (profile.role === 'facility') {
        navigate('/facility/dashboard');
      } else {
        navigate('/jobs');
      }
    }
  }, [user, profile, loading, navigate]);

  const stats = [
    { label: 'Active Jobs', value: '2,500+', icon: Briefcase },
    { label: 'Healthcare Facilities', value: '350+', icon: Building2 },
    { label: 'Job Seekers', value: '15,000+', icon: Users },
    { label: 'Successful Placements', value: '5,000+', icon: TrendingUp },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Verified Facilities',
      description: 'All healthcare facilities are verified and accredited by Saudi Health authorities.'
    },
    {
      icon: Clock,
      title: 'Fast Application',
      description: 'Apply to multiple positions with one click. Track your applications in real-time.'
    },
    {
      icon: Heart,
      title: 'Perfect Match',
      description: 'AI-powered job matching to find opportunities that fit your skills and preferences.'
    }
  ];

  const featuredSpecialties = [
    'Nurse', 'Physician', 'Medical Laboratory Specialist', 
    'Pharmacist', 'Radiologist', 'Physical Therapist'
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 hero-gradient opacity-95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent" />
        
        {/* Floating shapes */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-secondary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-glow/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="relative container py-24 md:py-32">
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 backdrop-blur flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">S</span>
              </div>
              <span className="font-display font-bold text-2xl text-primary-foreground">
                SHC Jobs
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="glass" asChild>
                <Link to="/auth">Sign In</Link>
              </Button>
              <Button variant="hero" asChild className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                <Link to="/auth?tab=register">Get Started</Link>
              </Button>
            </div>
          </nav>

          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
              Your Healthcare Career
              <br />
              <span className="text-secondary">Starts Here</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
              Connect with leading healthcare facilities across Saudi Arabia. 
              Find your perfect role in hospitals, clinics, and laboratories.
            </p>

            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="text"
                  placeholder="Job title, specialty, or keyword..."
                  className="h-14 pl-12 bg-background/95 border-0 text-foreground placeholder:text-muted-foreground shadow-xl"
                />
              </div>
              <Button size="xl" variant="hero" asChild className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Link to="/jobs">
                  Search Jobs
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>

            {/* Quick specialty links */}
            <div className="flex flex-wrap justify-center gap-2">
              {featuredSpecialties.map((specialty) => (
                <Link
                  key={specialty}
                  to={`/jobs?specialty=${encodeURIComponent(specialty)}`}
                  className="px-4 py-2 rounded-full bg-primary-foreground/10 text-primary-foreground text-sm hover:bg-primary-foreground/20 transition-colors"
                >
                  {specialty}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" 
              fill="hsl(var(--background))"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card 
                key={stat.label} 
                className="border-border/50 bg-card shadow-card animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-3xl font-display font-bold text-foreground mb-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why Choose SHC Jobs?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We're dedicated to connecting healthcare professionals with the best opportunities in Saudi Arabia.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={feature.title}
                className="border-border/50 bg-card shadow-card hover:shadow-lg transition-shadow animate-fade-in-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <CardContent className="p-8">
                  <div className="w-14 h-14 mb-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Job Seekers CTA */}
            <Card className="overflow-hidden border-0 shadow-xl">
              <CardContent className="p-0">
                <div className="hero-gradient p-8 md:p-10">
                  <Users className="h-12 w-12 text-primary-foreground mb-6" />
                  <h3 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-4">
                    For Healthcare Professionals
                  </h3>
                  <p className="text-primary-foreground/80 mb-6 text-lg">
                    Create your profile, upload your CV, and start applying to healthcare positions across Saudi Arabia.
                  </p>
                  <Button size="lg" variant="hero" asChild className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                    <Link to="/auth?tab=register&role=job_seeker">
                      Find Jobs Now
                      <ChevronRight className="h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Facilities CTA */}
            <Card className="overflow-hidden border-0 shadow-xl">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-8 md:p-10">
                  <Building2 className="h-12 w-12 text-secondary-foreground mb-6" />
                  <h3 className="font-display text-2xl md:text-3xl font-bold text-secondary-foreground mb-4">
                    For Healthcare Facilities
                  </h3>
                  <p className="text-secondary-foreground/80 mb-6 text-lg">
                    Post jobs, manage applicants, and find qualified healthcare professionals for your organization.
                  </p>
                  <Button size="lg" variant="hero" asChild className="bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90">
                    <Link to="/auth?tab=register&role=facility">
                      Post a Job
                      <ChevronRight className="h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl hero-gradient flex items-center justify-center">
                <span className="text-xl font-bold text-primary-foreground">S</span>
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                SHC Jobs
              </span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2024 Saudi Health Cluster Jobs Platform. All rights reserved.
            </p>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Saudi Arabia</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}