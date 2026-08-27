'use client';

import React, { useState, useEffect } from 'react';
import { Target, Trophy, Plus, CheckCircle2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { HabitStore } from '@/lib/storage/store';
import { Goal, Habit } from '@/types/habit';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  useEffect(() => {
    const store = HabitStore.getInstance();
    const update = () => {
      setGoals(store.getGoals());
      setHabits(store.getHabits());
    };
    update();
    return store.subscribe(update);
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Long-Term Goals</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">
            Connect daily habits to major milestones and personal achievements.
          </p>
        </div>
      </div>

      {/* Goal Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map((goal) => {
          const habit = habits.find((h) => h.id === goal.habit_id);
          const percentage = Math.round((goal.current_value / goal.target_value) * 100);

          return (
            <div key={goal.id} className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-btn bg-brand-500/10 text-brand-500 font-bold">
                    <Target className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{goal.name}</h3>
                    {habit && <p className="text-xs text-muted-foreground mt-0.5">Tied to habit: {habit.name}</p>}
                  </div>
                </div>

                <span className="text-2xl font-extrabold text-brand-500">{percentage}%</span>
              </div>

              {goal.description && <p className="text-xs text-muted-foreground leading-relaxed">{goal.description}</p>}

              <ProgressBar value={percentage} height="h-3" />

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                <span>
                  <strong className="text-foreground font-semibold">{goal.current_value}</strong> / {goal.target_value} {goal.unit}
                </span>
                {goal.deadline && <span>Deadline: {goal.deadline}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
