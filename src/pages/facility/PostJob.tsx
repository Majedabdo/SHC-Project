import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SAUDI_CITIES, SPECIALTIES } from '@/types';

export default function PostJob() {
  const navigate = useNavigate();
  const { facility } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', specialty: '', city: '', salary_min: '', salary_max: '',
    job_type: 'full_time', sector: 'private', experience_required: '',
    description: '', requirements: '', working_hours: '', shift_type: 'morning', benefits: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facility) return;
    setLoading(true);

    const { error } = await supabase.from('jobs').insert([{
      facility_id: facility.id,
      title: form.title,
      specialty: form.specialty,
      city: form.city,
      salary_min: form.salary_min ? parseInt(form.salary_min) : null,
      salary_max: form.salary_max ? parseInt(form.salary_max) : null,
      job_type: form.job_type as 'full_time' | 'part_time' | 'locum',
      sector: form.sector as 'government' | 'private',
      experience_required: form.experience_required || null,
      description: form.description || null,
      requirements: form.requirements || null,
      working_hours: form.working_hours || null,
      shift_type: form.shift_type as 'morning' | 'evening' | 'rotation',
      benefits: form.benefits || null,
      is_active: true
    }]);

    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Job posted successfully!' });
      navigate('/facility/jobs');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-8 max-w-2xl">
        <Link to="/facility/jobs" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />Back to Jobs
        </Link>
        <Card className="border-border/50 shadow-card">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Post a New Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Job Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required placeholder="e.g. Senior Nurse" />
                </div>
                <div className="space-y-2">
                  <Label>Specialty *</Label>
                  <Select value={form.specialty} onValueChange={(v) => setForm({...form, specialty: v})}>
                    <SelectTrigger><SelectValue placeholder="Select specialty" /></SelectTrigger>
                    <SelectContent>{SPECIALTIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <Select value={form.city} onValueChange={(v) => setForm({...form, city: v})}>
                    <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                    <SelectContent>{SAUDI_CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Min Salary (SAR)</Label>
                  <Input type="number" value={form.salary_min} onChange={(e) => setForm({...form, salary_min: e.target.value})} placeholder="e.g. 8000" />
                </div>
                <div className="space-y-2">
                  <Label>Max Salary (SAR)</Label>
                  <Input type="number" value={form.salary_max} onChange={(e) => setForm({...form, salary_max: e.target.value})} placeholder="e.g. 15000" />
                </div>
                <div className="space-y-2">
                  <Label>Job Type</Label>
                  <Select value={form.job_type} onValueChange={(v) => setForm({...form, job_type: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">Full Time</SelectItem>
                      <SelectItem value="part_time">Part Time</SelectItem>
                      <SelectItem value="locum">Locum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sector</Label>
                  <Select value={form.sector} onValueChange={(v) => setForm({...form, sector: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="government">Government</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Experience Required</Label>
                  <Input value={form.experience_required} onChange={(e) => setForm({...form, experience_required: e.target.value})} placeholder="e.g. 2+ years" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Job Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={4} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Requirements</Label>
                  <Textarea value={form.requirements} onChange={(e) => setForm({...form, requirements: e.target.value})} rows={3} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Benefits</Label>
                  <Textarea value={form.benefits} onChange={(e) => setForm({...form, benefits: e.target.value})} rows={2} placeholder="e.g. Health insurance, Housing allowance" />
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading || !form.title || !form.specialty || !form.city}>
                {loading ? 'Posting...' : 'Post Job'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}