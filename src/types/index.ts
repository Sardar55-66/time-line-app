export interface TimelineEvent {
  year: number;
  description: string;
}

export interface TimelinePeriod {
  id: number;
  startYear: number;
  endYear: number;
  events: TimelineEvent[];
  label?: string;
}

export interface TimelineData {
  periods: TimelinePeriod[];
} 