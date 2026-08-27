'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Trophy, Flame } from 'lucide-react';
import { ProgressBar } from '../ui/progress-bar';

interface ProgressCardProps {
  percentage: number;
  completedCount: number;
  totalScheduled: number;
  feedbackMessage: string;
  currentStreak?: number;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  percentage,
  completedCount,
  totalScheduled,
  feedbackMessage,
  currentStreak = 12,
}) => {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-6 md:p-8 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Today's Progress</span>
            <span className="h-1 w-1 rounded-full bg-brand-500" />
            <span className="flex items-center gap-1 text-amber-500">
              <Flame className="h-3.5 w-3.5 fill-amber-500" />
              {currentStreak} day streak
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <motion.span
              key={percentage}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground"
            >
              {percentage}%
            </motion.span>
            <span className="text-sm md:text-base font-medium text-muted-foreground">
              <span className="text-foreground font-semibold">{completedCount}</span> / {totalScheduled} completed
            </span>
          </div>
        </div>

        {percentage === 100 && (
          <motion.div
            initial={{ opacity: 0, rotate: -10 }}
            animate={{ opacity: 1, rotate: 0 }}
            className="hidden sm:flex items-center gap-2 rounded-btn bg-brand-500/10 border border-brand-500/20 px-4 py-2 text-brand-500 font-semibold text-sm"
          >
            <Trophy className="h-5 w-5" />
            <span>Perfect Day!</span>
          </motion.div>
        )}
      </div>

      <div className="mt-6">
        <ProgressBar value={percentage} height="h-3.5" barColor="bg-brand-500" />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs md:text-sm text-muted-foreground font-medium">
        <p className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-brand-500 shrink-0" />
          <span>{feedbackMessage}</span>
        </p>
      </div>
    </div>
  );
};
