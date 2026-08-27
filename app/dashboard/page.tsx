'use client';

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Sparkles, Plus, CheckCircle2, Calendar as CalendarIcon, Filter, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProgressCard } from '@/components/dashboard/progress-card';
import { HabitCard } from '@/components/dashboard/habit-card';
import { Button } from '@/components/ui/button';
import { EditHabitModal } from '@/components/habits/edit-habit-modal';
import { CreateHabitModal } from '@/components/habits/create-habit-modal';
import { HabitStore } from '@/lib/storage/store';
import { useAuth } from '@/lib/auth/auth-context';
import { getDailyProgress, getWeeklyAnalytics } from '@/lib/analytics/analytics-engine';
import { Habit, HabitCompletion } from '@/types/habit';

export default function DashboardPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'completed'>('all');
  const { user } = useAuth();
  const [profileName, setProfileName] = useState<string>('');

  useEffect(() => {
    const store = HabitStore.getInstance();
    const updateState = () => {
      setHabits(store.getHabits());
      setCompletions(store.getCompletions());
      setProfileName(user?.name || store.getProfile().name || '');
    };

    updateState();
    return store.subscribe(updateState);
  }, [user]);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const formattedDate = format(new Date(), 'EEEE, MMMM d');

  // Greeting logic
  const hour = new Date().getHours();
  const firstName = profileName.split(' ')[0];
  const nameSalutation = firstName ? `, ${firstName}` : '';

  let greeting = `Good morning${nameSalutation} 👋`;
  if (hour >= 12 && hour < 17) greeting = `Good afternoon${nameSalutation} ☀️`;
  else if (hour >= 17) greeting = `Good evening${nameSalutation} 🌙`;

  const dailyProgress = getDailyProgress(habits, completions, todayStr);
  const weeklyAnalytics = getWeeklyAnalytics(habits, completions, todayStr);

  const todayCompletionsMap = new Map<string, HabitCompletion>();
  completions
    .filter((c) => c.date === todayStr)
    .forEach((c) => todayCompletionsMap.set(c.habit_id, c));

  const scheduledToday = dailyProgress.scheduledHabits;

  const filteredHabits = scheduledToday.filter((habit) => {
    const comp = todayCompletionsMap.get(habit.id);
    const isDone = comp?.status === 'completed';
    if (filterTab === 'pending') return !isDone;
    if (filterTab === 'completed') return isDone;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Top Header & Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">{greeting}</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1 flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-brand-500" />
            <span>{formattedDate}</span>
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} className="gap-2 shadow-subtle self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          <span>Add Habit</span>
        </Button>
      </div>

      {/* Progress Card */}
      <ProgressCard
        percentage={dailyProgress.percentage}
        completedCount={dailyProgress.completedCount}
        totalScheduled={dailyProgress.totalScheduled}
        feedbackMessage={dailyProgress.feedbackMessage}
      />

      {/* Today's Habits Header & Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Today's Habits</h2>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              {scheduledToday.length}
            </span>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 rounded-btn bg-secondary/80 p-1 text-xs font-medium self-start sm:self-auto">
            <button
              onClick={() => setFilterTab('all')}
              className={`rounded-xs px-3 py-1 transition-all ${
                filterTab === 'all'
                  ? 'bg-card text-foreground shadow-subtle font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              All ({scheduledToday.length})
            </button>
            <button
              onClick={() => setFilterTab('pending')}
              className={`rounded-xs px-3 py-1 transition-all ${
                filterTab === 'pending'
                  ? 'bg-card text-foreground shadow-subtle font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Pending ({scheduledToday.filter((h) => todayCompletionsMap.get(h.id)?.status !== 'completed').length})
            </button>
            <button
              onClick={() => setFilterTab('completed')}
              className={`rounded-xs px-3 py-1 transition-all ${
                filterTab === 'completed'
                  ? 'bg-card text-foreground shadow-subtle font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Done ({scheduledToday.filter((h) => todayCompletionsMap.get(h.id)?.status === 'completed').length})
            </button>
          </div>
        </div>

        {/* Habits List */}
        {filteredHabits.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 text-brand-500 mb-3">
              ✦
            </div>
            <h3 className="text-lg font-semibold text-foreground">No habits found</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              {filterTab === 'completed'
                ? "You haven't completed any habits yet today. Keep going!"
                : filterTab === 'pending'
                ? "All caught up! You've finished all your scheduled habits for today."
                : "No habits scheduled for today. Click 'Add Habit' to get started."}
            </p>
            {filterTab === 'all' && (
              <Button onClick={() => setIsCreateOpen(true)} className="mt-4 gap-1.5" size="sm">
                <Plus className="h-4 w-4" />
                Create your first habit
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completion={todayCompletionsMap.get(habit.id)}
                  allCompletions={completions}
                  onEdit={(h) => setEditingHabit(h)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Weekly Visual Overview Widget */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">This Week</h3>
          <span className="text-xs font-semibold text-brand-500">
            {weeklyAnalytics.weeklyAverage}% weekly average
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weeklyAnalytics.days.map((day) => (
            <div key={day.fullDate} className="flex flex-col items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">{day.dayName}</span>
              <div className="relative flex h-16 w-full flex-col justify-end rounded-btn bg-secondary p-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${day.completionRate}%` }}
                  transition={{ duration: 0.5 }}
                  className={`w-full rounded-xs transition-colors ${
                    day.completionRate === 100
                      ? 'bg-brand-500'
                      : day.completionRate >= 50
                      ? 'bg-brand-500/70'
                      : day.completionRate > 0
                      ? 'bg-brand-500/30'
                      : 'bg-transparent'
                  }`}
                />
              </div>
              <span className="text-[11px] font-semibold text-foreground">{day.completionRate}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <CreateHabitModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <EditHabitModal
        habit={editingHabit}
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
      />
    </div>
  );
}
