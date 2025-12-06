// SHC Jobs Platform - Type Definitions

export type UserRole = 'job_seeker' | 'facility';
export type FacilityType = 'hospital' | 'clinic' | 'lab' | 'center';
export type JobType = 'full_time' | 'part_time' | 'locum';
export type SectorType = 'government' | 'private';
export type ShiftType = 'morning' | 'evening' | 'rotation';
export type ApplicationStatus = 'submitted' | 'under_review' | 'interview' | 'accepted' | 'rejected';
export type LanguagePref = 'ar' | 'en';

export interface Profile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  qualification?: string;
  specialty?: string;
  years_of_experience?: number;
  cv_url?: string;
  preferred_city?: string;
  preferred_job_type?: JobType;
  language?: LanguagePref;
  is_phone_verified?: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Facility {
  id: string;
  user_id: string;
  facility_name: string;
  facility_type: FacilityType;
  city: string;
  region?: string;
  address?: string;
  logo_url?: string;
  hr_manager_name?: string;
  hr_manager_email?: string;
  hr_manager_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  facility_id: string;
  title: string;
  specialty: string;
  city: string;
  salary_min?: number;
  salary_max?: number;
  job_type: JobType;
  sector: SectorType;
  experience_required?: string;
  description?: string;
  requirements?: string;
  working_hours?: string;
  shift_type?: ShiftType;
  benefits?: string;
  is_active: boolean;
  closes_at?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  facility?: Facility;
}

export interface Application {
  id: string;
  job_id: string;
  job_seeker_id: string;
  status: ApplicationStatus;
  notes?: string;
  notes_internal?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  job?: Job;
  job_seeker?: Profile;
}

export interface SavedJob {
  id: string;
  job_seeker_id: string;
  job_id: string;
  created_at: string;
  // Joined data
  job?: Job;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body?: string;
  is_read: boolean;
  created_at: string;
}

// Filter types
export interface JobFilters {
  search?: string;
  city?: string;
  specialty?: string;
  job_type?: JobType;
  sector?: SectorType;
  salary_min?: number;
  salary_max?: number;
}

// Saudi cities for filters
export const SAUDI_CITIES = [
  'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam',
  'Khobar', 'Dhahran', 'Tabuk', 'Abha', 'Taif',
  'Buraidah', 'Khamis Mushait', 'Najran', 'Jazan', 'Yanbu'
];

// Healthcare specialties
export const SPECIALTIES = [
  'Medical Laboratory Specialist',
  'Nurse',
  'Physician',
  'Pharmacist',
  'Radiologist',
  'Physical Therapist',
  'Dentist',
  'Surgeon',
  'Anesthesiologist',
  'Cardiologist',
  'Pediatrician',
  'Dermatologist',
  'Ophthalmologist',
  'Psychiatrist',
  'Emergency Medicine',
  'General Practitioner',
  'Healthcare Administrator'
];

// Application status display helpers
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  interview: 'Interview',
  accepted: 'Accepted',
  rejected: 'Rejected'
};

export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  submitted: 'bg-status-submitted text-primary-foreground',
  under_review: 'bg-status-under-review text-warning-foreground',
  interview: 'bg-status-interview text-secondary-foreground',
  accepted: 'bg-status-accepted text-success-foreground',
  rejected: 'bg-status-rejected text-destructive-foreground'
};