'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  Flame, 
  MoreVertical, 
  Edit3, 
  Copy, 
  Archive, 
  Trash2, 
  ChevronDown, 
  Plus, 
  Minus, 
  BookOpen, 
  Dumbbell, 
  Sparkles, 
  Code, 
  Sun,
  CheckSquare,
  Square
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Habit, HabitCompletion, ChecklistItem } from '@/types/habit';
import { calculateHabitStreak } from '@/lib/streaks/streak-engine';
import { HabitStore } from '@/lib/storage/store';
import { useToast } from '../ui/toast';
import confetti from 'canvas-confetti';

interface HabitCardProps {
  habit: Habit;
  completion?: HabitCompletion;
  allCompletions: HabitCompletion[];
  onEdit?: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  completion,
  allCompletions,
  onEdit,
}) => {
  const { showToast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChecklistExpanded, setIsChecklistExpanded] = useState(false);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(habit.checklist_items || []);

  const streakInfo = calculateHabitStreak(habit, allCompletions);
  const isCompleted = completion?.status === 'completed';
  const currentValue = completion?.value || 0;

  const handleToggle = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const store = HabitStore.getInstance();
    const { completion: newComp, isNew, previousCompletion } = store.toggleCompletion(habit.id);

    if (newComp.status === 'completed') {
      // Trigger confetti celebration on milestone / completion
      try {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#6C5CE7', '#10B981', '#F59E0B'],
        });
      } catch (err) {
        // Fallback gracefully if confetti unavailable
      }

      showToast({
        title: `Completed ${habit.name}!`,
        description: `${streakInfo.currentStreak + 1} day streak achieved.`,
        onUndo: () => {
          store.undoCompletion(habit.id, newComp.date, previousCompletion);
        },
      });
    } else {
      showToast({
        title: `Marked ${habit.name} as pending`,
        onUndo: () => {
          store.undoCompletion(habit.id, newComp.date, previousCompletion);
        },
      });
    }
  };

  const handleAdjustValue = (delta: number) => {
    const store = HabitStore.getInstance();
    const newValue = Math.max(0, currentValue + delta);
    store.updateCompletionValue(habit.id, completion?.date || new Date().toISOString().split('T')[0], newValue);
  };

  const handleToggleChecklistItem = (itemId: string) => {
    const updated = checklistItems.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    setChecklistItems(updated);

    const completedCount = updated.filter((i) => i.completed).length;
    const store = HabitStore.getInstance();

    if (completedCount === updated.length) {
      store.toggleCompletion(habit.id, undefined, updated.length);
      showToast({
        title: `All checklist items finished for ${habit.name}!`,
        onUndo: () => store.undoCompletion(habit.id, new Date().toISOString().split('T')[0]),
      });
    } else {
      store.updateCompletionValue(
        habit.id, 
        new Date().toISOString().split('T')[0], 
        completedCount
      );
    }
  };

  const handleDuplicate = () => {
    HabitStore.getInstance().duplicateHabit(habit.id);
    setIsMenuOpen(false);
    showToast({ title: `Duplicated ${habit.name}` });
  };

  const handleArchive = () => {
    HabitStore.getInstance().archiveHabit(habit.id);
    setIsMenuOpen(false);
    showToast({ title: `Archived ${habit.name}` });
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${habit.name}"? This action cannot be undone.`)) {
      HabitStore.getInstance().deleteHabit(habit.id);
      setIsMenuOpen(false);
      showToast({ title: `Deleted ${habit.name}` });
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={twMerge(
        clsx(
          'group relative flex flex-col rounded-lg border bg-card p-4 shadow-subtle transition-all duration-200 hover:shadow-card',
          isCompleted ? 'border-brand-500/30 bg-brand-500/[0.02]' : 'border-border'
        )
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          {/* Circular Interactive Check Button */}
          <button
            onClick={handleToggle}
            className={twMerge(
              clsx(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
                isCompleted
                  ? 'border-brand-500 bg-brand-500 text-white scale-105'
                  : 'border-muted-foreground/30 hover:border-brand-500/70 hover:bg-brand-500/10'
              )
            )}
            aria-label={`Toggle completion for ${habit.name}`}
          >
            {isCompleted ? (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
                <Check className="h-4 w-4 stroke-[3]" />
              </motion.div>
            ) : (
              <div className="h-2 w-2 rounded-full bg-transparent group-hover:bg-brand-500/40 transition-colors" />
            )}
          </button>

          {/* Habit Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/habits/${habit.id}`}
                className={twMerge(
                  clsx(
                    'font-semibold text-base tracking-tight truncate hover:underline hover:text-brand-500 transition-colors',
                    isCompleted ? 'text-muted-foreground line-through decoration-brand-500/50' : 'text-foreground'
                  )
                )}
              >
                {habit.name}
              </Link>

              {habit.type === 'checklist' && (
                <button
                  onClick={() => setIsChecklistExpanded(!isChecklistExpanded)}
                  className="p-1 rounded text-muted-foreground hover:bg-muted"
                >
                  <ChevronDown className={clsx('h-3.5 w-3.5 transition-transform', isChecklistExpanded && 'rotate-180')} />
                </button>
              )}
            </div>

            {/* Target Details */}
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <span>
                {habit.type === 'numeric' || habit.type === 'duration'
                  ? `${currentValue} / ${habit.target} ${habit.unit || ''}`
                  : habit.type === 'checklist'
                  ? `${checklistItems.filter((i) => i.completed).length} / ${checklistItems.length} steps`
                  : habit.target > 1
                  ? `${habit.target} times / day`
                  : 'Daily goal'}
              </span>
            </div>
          </div>
        </div>

        {/* Streak & Action Menu */}
        <div className="flex items-center gap-2">
          {streakInfo.currentStreak > 0 && (
            <div className="flex items-center gap-1 rounded-xs bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Flame className="h-3.5 w-3.5 fill-amber-500" />
              <span>{streakInfo.currentStreak} d</span>
            </div>
          )}

          {/* Action Menu Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 rounded-btn text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {isMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setIsMenuOpen(false)} />
                <div className="absolute right-0 z-30 mt-1 w-40 rounded-btn border border-border bg-card p-1 shadow-floating text-xs">
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onEdit?.(habit);
                    }}
                    className="flex w-full items-center gap-2 rounded-xs px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handleDuplicate}
                    className="flex w-full items-center gap-2 rounded-xs px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={handleArchive}
                    className="flex w-full items-center gap-2 rounded-xs px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Archive</span>
                  </button>
                  <div className="my-1 border-t border-border" />
                  <button
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 rounded-xs px-2.5 py-1.5 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Numerical & Duration Increment Controls */}
      {(habit.type === 'numeric' || habit.type === 'duration') && !isCompleted && (
        <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2 text-xs">
          <span className="text-muted-foreground font-medium">Log Progress:</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleAdjustValue(-1)}
              className="flex h-6 w-6 items-center justify-center rounded border border-border bg-background hover:bg-muted text-foreground"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center font-semibold text-foreground">{currentValue}</span>
            <button
              onClick={() => handleAdjustValue(1)}
              className="flex h-6 w-6 items-center justify-center rounded border border-border bg-background hover:bg-muted text-foreground"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Checklist Expanded Step Items */}
      {habit.type === 'checklist' && isChecklistExpanded && (
        <div className="mt-3 space-y-1.5 border-t border-border/50 pt-2">
          {checklistItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleToggleChecklistItem(item.id)}
              className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs hover:bg-muted/70 text-left transition-colors"
            >
              {item.completed ? (
                <CheckSquare className="h-3.5 w-3.5 text-brand-500" />
              ) : (
                <Square className="h-3.5 w-3.5 text-muted-foreground" />
              )}
              <span className={clsx(item.completed && 'line-through text-muted-foreground')}>
                {item.text}
              </span>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};
