export type HabitType = 'binary' | 'numeric' | 'duration' | 'checklist';

export type ScheduleType = 
  | 'everyday' 
  | 'weekdays' 
  | 'weekends' 
  | 'specific_days' 
  | 'x_per_week' 
  | 'custom';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface HabitSchedule {
  id?: string;
  habit_id?: string;
  schedule_type: ScheduleType;
  days_of_week: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  frequency: number; // For X times per week
  start_date?: string;
  end_date?: string | null;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  type: HabitType;
  category_id?: string | null;
  icon: string;
  color: string;
  target: number;
  unit?: string | null;
  checklist_items?: ChecklistItem[] | null;
  reminder_time?: string | null;
  start_date: string;
  end_date?: string | null;
  is_archived: boolean;
  order: number;
  created_at: string;
  updated_at: string;
  schedule: HabitSchedule;
}

export type HabitCompletionStatus = 'completed' | 'partial' | 'missed' | 'skipped';

export interface HabitCompletion {
  id: string;
  habit_id: string;
  date: string; // YYYY-MM-DD
  status: HabitCompletionStatus;
  value: number; // e.g. 17 for 17/20 pages
  note?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id?: string | null;
  name: string;
  icon: string;
  color: string;
  is_default?: boolean;
  created_at?: string;
}

export interface Goal {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  habit_id?: string;
  target_value: number;
  current_value: number;
  unit: string;
  deadline?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  email: string;
  avatar_url?: string;
  timezone: string;
  theme: 'light' | 'dark' | 'system';
  created_at: string;
  updated_at: string;
}
