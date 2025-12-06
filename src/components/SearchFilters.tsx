import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { JobFilters, JobType, SectorType, SAUDI_CITIES, SPECIALTIES } from '@/types';
import { cn } from '@/lib/utils';

interface SearchFiltersProps {
  filters: JobFilters;
  onFiltersChange: (filters: JobFilters) => void;
  className?: string;
}

export function SearchFilters({ filters, onFiltersChange, className }: SearchFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [salaryRange, setSalaryRange] = useState<[number, number]>([
    filters.salary_min || 0,
    filters.salary_max || 50000
  ]);

  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleFilterChange = (key: keyof JobFilters, value: string | number | undefined) => {
    onFiltersChange({ ...filters, [key]: value === 'all' ? undefined : value });
  };

  const handleSalaryChange = (values: number[]) => {
    setSalaryRange([values[0], values[1]]);
    onFiltersChange({
      ...filters,
      salary_min: values[0] > 0 ? values[0] : undefined,
      salary_max: values[1] < 50000 ? values[1] : undefined
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
    setSalaryRange([0, 50000]);
  };

  const hasActiveFilters = filters.city || filters.specialty || filters.job_type || 
    filters.sector || filters.salary_min || filters.salary_max;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search jobs, facilities, or keywords..."
            value={filters.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 h-12 bg-card border-border"
          />
        </div>
        <Button
          variant={showFilters ? "default" : "outline"}
          size="lg"
          onClick={() => setShowFilters(!showFilters)}
          className="h-12 gap-2"
        >
          <Filter className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-secondary" />
          )}
        </Button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="p-4 rounded-xl bg-card border border-border space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-foreground">Filters</h3>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
                <X className="h-3 w-3" />
                Clear all
              </Button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* City */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">City</Label>
              <Select
                value={filters.city || 'all'}
                onValueChange={(value) => handleFilterChange('city', value)}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {SAUDI_CITIES.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Specialty */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Specialty</Label>
              <Select
                value={filters.specialty || 'all'}
                onValueChange={(value) => handleFilterChange('specialty', value)}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All specialties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  {SPECIALTIES.map((spec) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Job Type */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Job Type</Label>
              <Select
                value={filters.job_type || 'all'}
                onValueChange={(value) => handleFilterChange('job_type', value as JobType)}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full_time">Full Time</SelectItem>
                  <SelectItem value="part_time">Part Time</SelectItem>
                  <SelectItem value="locum">Locum</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sector */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Sector</Label>
              <Select
                value={filters.sector || 'all'}
                onValueChange={(value) => handleFilterChange('sector', value as SectorType)}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="All sectors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sectors</SelectItem>
                  <SelectItem value="government">Government</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Salary Range */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm text-muted-foreground">Salary Range (SAR/month)</Label>
              <span className="text-sm font-medium text-foreground">
                {salaryRange[0].toLocaleString()} - {salaryRange[1].toLocaleString()}
              </span>
            </div>
            <Slider
              value={salaryRange}
              min={0}
              max={50000}
              step={1000}
              onValueChange={handleSalaryChange}
              className="py-2"
            />
          </div>
        </div>
      )}
    </div>
  );
}