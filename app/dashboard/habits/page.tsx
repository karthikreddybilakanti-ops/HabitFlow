'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, CheckSquare, Archive, Flame, ChevronRight, MoreVertical, Edit3, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreateHabitModal } from '@/components/habits/create-habit-modal';
import { EditHabitModal } from '@/components/habits/edit-habit-modal';
import { HabitStore } from '@/lib/storage/store';
import { calculateHabitStreak } from '@/lib/streaks/streak-engine';
import { Habit, HabitCompletion, Category } from '@/types/habit';

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    const store = HabitStore.getInstance();
    const update = () => {
      setHabits(store.getHabits());
      setCompletions(store.getCompletions());
      setCategories(store.getCategories());
    };
    update();
    return store.subscribe(update);
  }, []);

  const filteredHabits = habits.filter((h) => {
    if (showArchived) return h.is_archived;
    if (h.is_archived) return false;
    if (selectedCategory !== 'all' && h.category_id !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Habit Management</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">
            Organize, configure schedules, and track long-term progress for all your habits.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)} className="gap-2 shadow-subtle self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          <span>New Habit</span>
        </Button>
      </div>

      {/* Category & Archive Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`rounded-btn px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-brand-500 text-white'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-btn px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-brand-500 text-white'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowArchived(!showArchived)}
          className={`flex items-center gap-1.5 rounded-btn px-3 py-1.5 text-xs font-medium border transition-colors ${
            showArchived
              ? 'border-brand-500 bg-brand-500/10 text-brand-500'
              : 'border-border bg-card text-muted-foreground hover:text-foreground'
          }`}
        >
          <Archive className="h-3.5 w-3.5" />
          <span>{showArchived ? 'Showing Archived' : 'Show Archived'}</span>
        </button>
      </div>

      {/* Habit Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHabits.map((habit) => {
          const streak = calculateHabitStreak(habit, completions);
          const category = categories.find((c) => c.id === habit.category_id);

          return (
            <div
              key={habit.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-subtle hover:shadow-card transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-btn text-white font-bold"
                      style={{ backgroundColor: habit.color }}
                    >
                      <CheckSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <Link
                        href={`/dashboard/habits/${habit.id}`}
                        className="font-bold text-base text-foreground hover:text-brand-500 transition-colors"
                      >
                        {habit.name}
                      </Link>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {habit.target} {habit.unit || 'times'} / {habit.schedule.schedule_type}
                      </div>
                    </div>
                  </div>
                </div>

                {habit.description && (
                  <p className="text-xs text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                    {habit.description}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>{streak.currentStreak} day streak</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingHabit(habit)}
                    className="h-8 text-xs px-2"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Link href={`/dashboard/habits/${habit.id}`}>
                    <Button size="sm" variant="outline" className="h-8 text-xs gap-1">
                      <span>View</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <CreateHabitModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <EditHabitModal
        habit={editingHabit}
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
      />
    </div>
  );
}
