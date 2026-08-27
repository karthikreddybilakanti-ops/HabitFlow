'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  height?: string;
  barColor?: string;
  className?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  height = 'h-3',
  barColor = 'bg-brand-500',
  className,
  showLabel = false,
}) => {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  return (
    <div className={twMerge('w-full', className)}>
      <div className={twMerge('relative w-full overflow-hidden rounded-full bg-secondary/80', height)}>
        <motion.div
          className={twMerge('h-full rounded-full transition-all', barColor)}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-right text-xs font-medium text-muted-foreground">
          {percentage}%
        </div>
      )}
    </div>
  );
};
