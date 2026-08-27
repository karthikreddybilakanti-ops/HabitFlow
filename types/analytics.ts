import { HabitCompletionStatus } from './habit';

export interface HabitStreak {
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  longestConsistencyPeriod: number; // in days
}

export interface DayHabitStatus {
  habitId: string;
  habitName: string;
  status: HabitCompletionStatus;
  value: number;
  target: number;
  unit?: string;
  color: string;
  icon: string;
}

export interface CalendarDayData {
  date: string; // YYYY-MM-DD
  completionRate: number; // 0 to 100
  totalScheduled: number;
  totalCompleted: number;
  intensity: 'none' | 'low' | 'medium' | 'high' | 'perfect';
  habits: DayHabitStatus[];
}

export interface WeeklyAnalyticsData {
  days: {
    dayName: string; // e.g. "M", "T"
    fullDate: string; // YYYY-MM-DD
    completionRate: number;
    completedCount: number;
    scheduledCount: number;
  }[];
  weeklyAverage: number;
  previousWeekAverage: number;
  improvementPercentage: number;
  bestDay: string;
  weakestDay: string;
}

export interface MonthlyAnalyticsData {
  monthlyCompletionRate: number;
  previousMonthCompletionRate: number;
  perfectDaysCount: number;
  bestHabitName: string;
  weakestHabitName: string;
  longestStreak: number;
}

export interface HabitDetailStats {
  currentStreak: number;
  bestStreak: number;
  completionRate: number;
  weeklyAverage: number;
  monthlyAverage: number;
  totalCompletions: number;
  strongestDay: string;
  weakestDay: string;
  last30DaysRate: number;
  completionsThisMonth: number;
  daysInMonth: number;
}

export interface OverallAnalytics {
  completionRate: number;
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  activeHabitsCount: number;
  perfectDaysTotal: number;
  perfectDaysStreak: number;
  perfectDaysMonthly: number;
  categoryDistribution: { categoryName: string; count: number; color: string }[];
}
