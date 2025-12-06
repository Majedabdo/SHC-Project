import { Badge } from '@/components/ui/badge';
import { ApplicationStatus, APPLICATION_STATUS_LABELS } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

const statusStyles: Record<ApplicationStatus, string> = {
  submitted: 'bg-primary/10 text-primary border-primary/20',
  under_review: 'bg-warning/10 text-warning border-warning/20',
  interview: 'bg-secondary/10 text-secondary border-secondary/20',
  accepted: 'bg-success/10 text-success border-success/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20'
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge 
      variant="outline" 
      className={cn(
        'font-medium',
        statusStyles[status],
        className
      )}
    >
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}