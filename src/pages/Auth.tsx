import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Building2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole, FacilityType, SAUDI_CITIES, SPECIALTIES } from '@/types';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const jobSeekerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
  specialty: z.string().optional(),
});

const facilitySchema = z.object({
  name: z.string().min(2, 'Contact name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  facilityName: z.string().min(2, 'Facility name is required'),
  facilityType: z.string(),
  city: z.string().min(1, 'City is required'),
});

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'login');
  const [roleType, setRoleType] = useState<UserRole>(
    (searchParams.get('role') as UserRole) || 'job_seeker'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { signIn, signUp, user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [jobSeekerForm, setJobSeekerForm] = useState({
    name: '', email: '', password: '', phone: '', specialty: ''
  });
  const [facilityForm, setFacilityForm] = useState({
    name: '', email: '', password: '', facilityName: '', 
    facilityType: 'hospital' as FacilityType, city: ''
  });

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user && profile) {
      if (profile.role === 'facility') {
        navigate('/facility/dashboard');
      } else {
        navigate('/jobs');
      }
    }
  }, [user, profile, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    try {
      loginSchema.parse(loginForm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach(e => {
          if (e.path[0]) newErrors[e.path[0] as string] = e.message;
        });
        setErrors(newErrors);
        return;
      }
    }

    setIsLoading(true);
    const { error } = await signIn(loginForm.email, loginForm.password);
    setIsLoading(false);

    if (error) {
      toast({
        title: 'Login Failed',
        description: error.message === 'Invalid login credentials' 
          ? 'Invalid email or password. Please try again.'
          : error.message,
        variant: 'destructive'
      });
    }
  };

  const handleJobSeekerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      jobSeekerSchema.parse(jobSeekerForm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach(e => {
          if (e.path[0]) newErrors[e.path[0] as string] = e.message;
        });
        setErrors(newErrors);
        return;
      }
    }

    setIsLoading(true);
    const { error } = await signUp(
      jobSeekerForm.email, 
      jobSeekerForm.password, 
      jobSeekerForm.name,
      'job_seeker'
    );
    setIsLoading(false);

    if (error) {
      toast({
        title: 'Registration Failed',
        description: error.message.includes('already registered')
          ? 'This email is already registered. Please sign in instead.'
          : error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Account Created!',
        description: 'Welcome to SHC Jobs. You can now browse and apply for jobs.',
      });
    }
  };

  const handleFacilityRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      facilitySchema.parse(facilityForm);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach(e => {
          if (e.path[0]) newErrors[e.path[0] as string] = e.message;
        });
        setErrors(newErrors);
        return;
      }
    }

    setIsLoading(true);
    const { error } = await signUp(
      facilityForm.email,
      facilityForm.password,
      facilityForm.name,
      'facility',
      {
        facility_name: facilityForm.facilityName,
        facility_type: facilityForm.facilityType,
        city: facilityForm.city,
        hr_manager_name: facilityForm.name,
        hr_manager_email: facilityForm.email
      }
    );
    setIsLoading(false);

    if (error) {
      toast({
        title: 'Registration Failed',
        description: error.message.includes('already registered')
          ? 'This email is already registered. Please sign in instead.'
          : error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Facility Registered!',
        description: 'Welcome to SHC Jobs. You can now post jobs and manage applicants.',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/50 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to home */}
        <Link 
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <Card className="border-border/50 shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl hero-gradient flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-foreground">S</span>
            </div>
            <CardTitle className="font-display text-2xl">
              {activeTab === 'login' ? 'Welcome Back' : 'Create Account'}
            </CardTitle>
            <CardDescription>
              {activeTab === 'login' 
                ? 'Sign in to access your account' 
                : 'Join the Saudi healthcare job network'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-2 mb-6">
                <TabsTrigger value="login">Sign In</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              {/* Login Tab */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className={errors.email ? 'border-destructive' : ''}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className={errors.password ? 'border-destructive' : ''}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-destructive">{errors.password}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? 'Signing in...' : 'Sign In'}
                  </Button>
                </form>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register">
                {/* Role selector */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <Button
                    type="button"
                    variant={roleType === 'job_seeker' ? 'default' : 'outline'}
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => setRoleType('job_seeker')}
                  >
                    <User className="h-6 w-6" />
                    <span className="text-sm">Job Seeker</span>
                  </Button>
                  <Button
                    type="button"
                    variant={roleType === 'facility' ? 'default' : 'outline'}
                    className="h-auto py-4 flex-col gap-2"
                    onClick={() => setRoleType('facility')}
                  >
                    <Building2 className="h-6 w-6" />
                    <span className="text-sm">Healthcare Facility</span>
                  </Button>
                </div>

                {/* Job Seeker Registration */}
                {roleType === 'job_seeker' && (
                  <form onSubmit={handleJobSeekerRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="js-name">Full Name</Label>
                      <Input
                        id="js-name"
                        placeholder="Your full name"
                        value={jobSeekerForm.name}
                        onChange={(e) => setJobSeekerForm({ ...jobSeekerForm, name: e.target.value })}
                        className={errors.name ? 'border-destructive' : ''}
                      />
                      {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="js-email">Email</Label>
                      <Input
                        id="js-email"
                        type="email"
                        placeholder="your@email.com"
                        value={jobSeekerForm.email}
                        onChange={(e) => setJobSeekerForm({ ...jobSeekerForm, email: e.target.value })}
                        className={errors.email ? 'border-destructive' : ''}
                      />
                      {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="js-password">Password</Label>
                      <div className="relative">
                        <Input
                          id="js-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={jobSeekerForm.password}
                          onChange={(e) => setJobSeekerForm({ ...jobSeekerForm, password: e.target.value })}
                          className={errors.password ? 'border-destructive' : ''}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="js-specialty">Specialty (Optional)</Label>
                      <Select
                        value={jobSeekerForm.specialty}
                        onValueChange={(value) => setJobSeekerForm({ ...jobSeekerForm, specialty: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your specialty" />
                        </SelectTrigger>
                        <SelectContent>
                          {SPECIALTIES.map((spec) => (
                            <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                      {isLoading ? 'Creating account...' : 'Create Account'}
                    </Button>
                  </form>
                )}

                {/* Facility Registration */}
                {roleType === 'facility' && (
                  <form onSubmit={handleFacilityRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fac-name">Contact Person Name</Label>
                      <Input
                        id="fac-name"
                        placeholder="HR Manager name"
                        value={facilityForm.name}
                        onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                        className={errors.name ? 'border-destructive' : ''}
                      />
                      {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fac-facilityName">Facility Name</Label>
                      <Input
                        id="fac-facilityName"
                        placeholder="Hospital / Clinic name"
                        value={facilityForm.facilityName}
                        onChange={(e) => setFacilityForm({ ...facilityForm, facilityName: e.target.value })}
                        className={errors.facilityName ? 'border-destructive' : ''}
                      />
                      {errors.facilityName && <p className="text-xs text-destructive">{errors.facilityName}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Facility Type</Label>
                        <Select
                          value={facilityForm.facilityType}
                          onValueChange={(value) => setFacilityForm({ ...facilityForm, facilityType: value as FacilityType })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hospital">Hospital</SelectItem>
                            <SelectItem value="clinic">Clinic</SelectItem>
                            <SelectItem value="lab">Laboratory</SelectItem>
                            <SelectItem value="center">Medical Center</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>City</Label>
                        <Select
                          value={facilityForm.city}
                          onValueChange={(value) => setFacilityForm({ ...facilityForm, city: value })}
                        >
                          <SelectTrigger className={errors.city ? 'border-destructive' : ''}>
                            <SelectValue placeholder="Select city" />
                          </SelectTrigger>
                          <SelectContent>
                            {SAUDI_CITIES.map((city) => (
                              <SelectItem key={city} value={city}>{city}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fac-email">Email</Label>
                      <Input
                        id="fac-email"
                        type="email"
                        placeholder="facility@email.com"
                        value={facilityForm.email}
                        onChange={(e) => setFacilityForm({ ...facilityForm, email: e.target.value })}
                        className={errors.email ? 'border-destructive' : ''}
                      />
                      {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fac-password">Password</Label>
                      <div className="relative">
                        <Input
                          id="fac-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={facilityForm.password}
                          onChange={(e) => setFacilityForm({ ...facilityForm, password: e.target.value })}
                          className={errors.password ? 'border-destructive' : ''}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                      {isLoading ? 'Creating account...' : 'Register Facility'}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}