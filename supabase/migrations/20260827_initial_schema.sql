-- Database Schema for HabitFlow (Personal Habit Tracker)
-- Version 1.0

-- 1. Create User Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  timezone TEXT DEFAULT 'UTC',
  theme TEXT DEFAULT 'light',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Sparkles',
  color TEXT NOT NULL DEFAULT '#6C5CE7',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Habits table
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('binary', 'numeric', 'duration', 'checklist')),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  icon TEXT NOT NULL DEFAULT 'CheckCircle2',
  color TEXT NOT NULL DEFAULT '#6C5CE7',
  target INTEGER NOT NULL DEFAULT 1,
  unit TEXT,
  reminder_time TIME,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Habit Schedules table
CREATE TABLE IF NOT EXISTS public.habit_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  schedule_type TEXT NOT NULL CHECK (schedule_type IN ('everyday', 'weekdays', 'weekends', 'specific_days', 'x_per_week', 'custom')),
  days_of_week INTEGER[] DEFAULT ARRAY[0,1,2,3,4,5,6],
  frequency INTEGER DEFAULT 7,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Habit Completions table
CREATE TABLE IF NOT EXISTS public.habit_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'partial', 'missed', 'skipped')),
  value INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_habit_completion_per_day UNIQUE (habit_id, date)
);

-- 6. Create Goals table
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  habit_id UUID REFERENCES public.habits(id) ON DELETE SET NULL,
  target_value INTEGER NOT NULL,
  current_value INTEGER DEFAULT 0,
  unit TEXT NOT NULL,
  deadline DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- RLS Policies (User can only access records belonging to user_id)
CREATE POLICY "Users can access own profile" ON public.profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can access own categories" ON public.categories FOR ALL USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Users can access own habits" ON public.habits FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can access own schedules" ON public.habit_schedules FOR ALL USING (
  EXISTS (SELECT 1 FROM public.habits WHERE public.habits.id = public.habit_schedules.habit_id AND public.habits.user_id = auth.uid())
);
CREATE POLICY "Users can access own completions" ON public.habit_completions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.habits WHERE public.habits.id = public.habit_completions.habit_id AND public.habits.user_id = auth.uid())
);
CREATE POLICY "Users can access own goals" ON public.goals FOR ALL USING (auth.uid() = user_id);
