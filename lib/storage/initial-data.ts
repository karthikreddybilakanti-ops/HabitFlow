import { Habit, Category, HabitCompletion, Goal } from '@/types/habit';
import { format } from 'date-fns';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-health', name: 'Health', icon: 'Heart', color: '#EF4444', is_default: true },
  { id: 'cat-fitness', name: 'Fitness', icon: 'Dumbbell', color: '#10B981', is_default: true },
  { id: 'cat-study', name: 'Study', icon: 'BookOpen', color: '#3B82F6', is_default: true },
  { id: 'cat-work', name: 'Work', icon: 'Briefcase', color: '#6366F1', is_default: true },
  { id: 'cat-sleep', name: 'Sleep', icon: 'Moon', color: '#8B5CF6', is_default: true },
  { id: 'cat-personal', name: 'Personal', icon: 'User', color: '#6C5CE7', is_default: true },
  { id: 'cat-finance', name: 'Finance', icon: 'DollarSign', color: '#F59E0B', is_default: true },
  { id: 'cat-creativity', name: 'Creativity', icon: 'Palette', color: '#EC4899', is_default: true },
  { id: 'cat-relationships', name: 'Relationships', icon: 'Users', color: '#14B8A6', is_default: true },
  { id: 'cat-other', name: 'Other', icon: 'Sparkles', color: '#6B7280', is_default: true },
];

/**
 * Creates starter habits for a new user (0 completions, 0 streaks).
 */
export function getStarterHabits(userId: string): Habit[] {
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  return [
    {
      id: `starter-habit-1-${userId}`,
      user_id: userId,
      name: 'Reading',
      description: 'Read non-fiction books or articles to expand knowledge.',
      type: 'numeric',
      category_id: 'cat-personal',
      icon: 'BookOpen',
      color: '#6C5CE7',
      target: 20,
      unit: 'pages',
      reminder_time: '20:00',
      start_date: todayStr,
      is_archived: false,
      order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      schedule: {
        schedule_type: 'everyday',
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        frequency: 7,
      },
    },
    {
      id: `starter-habit-2-${userId}`,
      user_id: userId,
      name: 'Exercise',
      description: '30 minutes of physical workout or workout session.',
      type: 'duration',
      category_id: 'cat-fitness',
      icon: 'Dumbbell',
      color: '#10B981',
      target: 30,
      unit: 'minutes',
      reminder_time: '07:30',
      start_date: todayStr,
      is_archived: false,
      order: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      schedule: {
        schedule_type: 'weekdays',
        days_of_week: [1, 2, 3, 4, 5],
        frequency: 5,
      },
    },
    {
      id: `starter-habit-3-${userId}`,
      user_id: userId,
      name: 'Meditation',
      description: '10 minutes of mindful breathing and stillness.',
      type: 'duration',
      category_id: 'cat-health',
      icon: 'Sparkles',
      color: '#8B5CF6',
      target: 10,
      unit: 'minutes',
      reminder_time: '08:00',
      start_date: todayStr,
      is_archived: false,
      order: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      schedule: {
        schedule_type: 'everyday',
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        frequency: 7,
      },
    },
    {
      id: `starter-habit-4-${userId}`,
      user_id: userId,
      name: 'Coding Practice',
      description: 'Practice programming algorithms and build side projects.',
      type: 'duration',
      category_id: 'cat-study',
      icon: 'Code',
      color: '#3B82F6',
      target: 60,
      unit: 'minutes',
      reminder_time: '19:00',
      start_date: todayStr,
      is_archived: false,
      order: 4,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      schedule: {
        schedule_type: 'weekdays',
        days_of_week: [1, 2, 3, 4, 5],
        frequency: 5,
      },
    },
    {
      id: `starter-habit-5-${userId}`,
      user_id: userId,
      name: 'Drink Water',
      description: 'Stay hydrated throughout the day.',
      type: 'numeric',
      category_id: 'cat-health',
      icon: 'Sun',
      color: '#06B6D4',
      target: 8,
      unit: 'glasses',
      reminder_time: '09:00',
      start_date: todayStr,
      is_archived: false,
      order: 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      schedule: {
        schedule_type: 'everyday',
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        frequency: 7,
      },
    },
  ];
}

/**
 * Creates starter goals for a new user with ZERO progress.
 */
export function getStarterGoals(userId: string): Goal[] {
  return [
    {
      id: `starter-goal-1-${userId}`,
      user_id: userId,
      name: 'Read 12 Books This Year',
      description: 'Complete 20 pages daily to finish 1 book per month.',
      habit_id: `starter-habit-1-${userId}`,
      target_value: 2400,
      current_value: 0, // Starts at 0!
      unit: 'pages',
      deadline: '2026-12-31',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: `starter-goal-2-${userId}`,
      user_id: userId,
      name: 'Build 100-Day Workout Streak',
      description: 'Consistent 30-minute daily exercises.',
      habit_id: `starter-habit-2-${userId}`,
      target_value: 100,
      current_value: 0, // Starts at 0!
      unit: 'days',
      deadline: '2026-12-31',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
}
