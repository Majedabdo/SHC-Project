import { MapPin, Building2, Clock, Banknote, Bookmark, BookmarkCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Job, JobType } from '@/types';
import { cn } from '@/lib/utils';

interface JobCardProps {
  job: Job;
  isSaved?: boolean;
  onSave?: () => void;
  onClick?: () => void;
  showFacility?: boolean;
}

const jobTypeLabels: Record<JobType, string> = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  locum: 'Locum'
};

export function JobCard({ job, isSaved, onSave, onClick, showFacility = true }: JobCardProps) {
  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Competitive';
    if (min && max) return `SAR ${min.toLocaleString()} - ${max.toLocaleString()}`;
    if (min) return `From SAR ${min.toLocaleString()}`;
    return `Up to SAR ${max?.toLocaleString()}`;
  };

  return (
    <Card 
      className={cn(
        "group cursor-pointer transition-all duration-300 hover:shadow-card hover:border-primary/20",
        "bg-card border border-border/50"
      )}
      onClick={onClick}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          {/* Logo */}
          <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center overflow-hidden">
            {job.facility?.logo_url ? (
              <img 
                src={job.facility.logo_url} 
                alt={job.facility.facility_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building2 className="w-7 h-7 text-primary" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-semibold text-foreground text-lg leading-tight group-hover:text-primary transition-colors">
                  {job.title}
                </h3>
                {showFacility && job.facility && (
                  <p className="text-muted-foreground text-sm mt-0.5">
                    {job.facility.facility_name}
                  </p>
                )}
              </div>
              {onSave && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0 h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSave();
                  }}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 text-primary fill-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5 text-muted-foreground" />
                  )}
                </Button>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {job.city}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {jobTypeLabels[job.job_type]}
              </span>
              <span className="flex items-center gap-1.5">
                <Banknote className="h-4 w-4" />
                {formatSalary(job.salary_min, job.salary_max)}
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge variant="secondary" className="bg-accent text-accent-foreground">
                {job.specialty}
              </Badge>
              <Badge 
                variant="outline" 
                className={cn(
                  job.sector === 'government' 
                    ? 'border-success/50 text-success' 
                    : 'border-primary/50 text-primary'
                )}
              >
                {job.sector === 'government' ? 'Government' : 'Private'}
              </Badge>
              {job.experience_required && (
                <Badge variant="outline" className="text-muted-foreground">
                  {job.experience_required}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}