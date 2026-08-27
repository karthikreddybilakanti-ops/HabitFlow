'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Flame, Calendar, Award, BarChart2, Edit3, Archive, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HabitStore } from '@/lib/storage/store';
import { calculateHabitStreak } from '@/lib/streaks/streak-engine';
import { getHabitDetailStats } from '@/lib/analytics/analytics-engine';
import { Habit, HabitCompletion } from '@/types/habit';
import { EditHabitModal } from '@/components/habits/edit-habit-modal';
import { format, parseISO, subDays } from 'date-fns';

export default function HabitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const habitId = params.id as string;

  const [habit, setHabit] = useState<Habit | null>(null);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    const store = HabitStore.getInstance();
    const update = () => {
      const h = store.getHabit(habitId);
      if (h) {
        setHabit(h);
        setCompletions(store.getCompletions());
      }
    };
    update();
    return store.subscribe(update);
  }, [habitId]);

  if (!habit) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold">Habit not found</h2>
        <Button onClick={() => router.push('/dashboard/habits')} variant="outline">
          Back to Habits
        </Button>
      </div>
    );
  }

  const streak = calculateHabitStreak(habit, completions);
  const stats = getHabitDetailStats(habit, completions);

  // Generate 30-day consistency visual grid
  const today = new Date();
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = subDays(today, 29 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const comp = completions.find((c) => c.habit_id === habit.id && c.date === dateStr);
    return {
      dateStr,
      dayLabel: format(d, 'd'),
      status: comp ? comp.status : 'none',
    };
  });

  const handleArchive = () => {
    HabitStore.getInstance().archiveHabit(habit.id);
    router.push('/dashboard/habits');
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
      HabitStore.getInstance().deleteHabit(habit.id);
      router.push('/dashboard/habits');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <div>
        <Link
          href="/dashboard/habits"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to habits</span>
        </Link>
      </div>

      {/* Habit Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-xl text-white shadow-card"
            style={{ backgroundColor: habit.color }}
          >
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground uppercase">{habit.name}</h1>
            <p className="text-sm font-medium text-muted-foreground mt-0.5">
              {habit.target} {habit.unit || 'times'} / day • {habit.schedule.schedule_type}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)} className="gap-1.5">
            <Edit3 className="h-4 w-4" />
            <span>Edit</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleArchive} className="gap-1.5 text-muted-foreground">
            <Archive className="h-4 w-4" />
            <span>Archive</span>
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete} className="p-2">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Primary Key Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Streak</div>
          <div className="mt-2 flex items-center gap-2">
            <Flame className="h-6 w-6 text-amber-500 fill-amber-500" />
            <span className="text-3xl font-extrabold text-foreground">{streak.currentStreak}</span>
            <span className="text-xs text-muted-foreground">days</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completion Rate</div>
          <div className="mt-2 text-3xl font-extrabold text-brand-500">{stats.completionRate}%</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">This Month</div>
          <div className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.completionsThisMonth} / {stats.daysInMonth}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Best Streak</div>
          <div className="mt-2 flex items-center gap-2">
            <Award className="h-6 w-6 text-indigo-500" />
            <span className="text-3xl font-extrabold text-foreground">{streak.bestStreak}</span>
            <span className="text-xs text-muted-foreground">days</span>
          </div>
        </div>
      </div>

      {/* 30-Day Consistency Grid Visual */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          30-Day Consistency History
        </h3>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2">
          {last30Days.map((day) => (
            <div
              key={day.dateStr}
              title={`${day.dateStr}: ${day.status}`}
              className={`flex h-10 w-full flex-col items-center justify-center rounded-btn text-xs font-semibold transition-all ${
                day.status === 'completed'
                  ? 'bg-brand-500 text-white shadow-subtle'
                  : day.status === 'partial'
                  ? 'bg-brand-500/40 text-white'
                  : 'bg-muted text-muted-foreground border border-border'
              }`}
            >
              {day.dayLabel}
            </div>
          ))}
        </div>
      </div>

      {/* Insights Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Performance Insights</h4>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex justify-between py-1 border-b border-border">
              <span>Strongest Day</span>
              <span className="font-semibold text-foreground">{stats.strongestDay}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border">
              <span>Weakest Day</span>
              <span className="font-semibold text-foreground">{stats.weakestDay}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Total Lifetime Completions</span>
              <span className="font-semibold text-foreground">{streak.totalCompletions} times</span>
            </div>
          </div>
        </div>

        {habit.description && (
          <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-2">
            <h4 className="text-sm font-semibold text-foreground">Habit Motivation</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">{habit.description}</p>
          </div>
        )}
      </div>

      <EditHabitModal habit={habit} isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} />
    </div>
  );
}
