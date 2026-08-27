import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Flame } from 'lucide-react';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'streak' | 'outline' | 'success';
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = 'default', children, ...props }) => {
  const base = 'inline-flex items-center rounded-xs px-2.5 py-0.5 text-xs font-medium transition-colors';
  
  const variants = {
    default: 'bg-brand-500/10 text-brand-500 border border-brand-500/20',
    secondary: 'bg-secondary text-secondary-foreground',
    streak: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-semibold',
    outline: 'border border-border text-foreground',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
  };

  return (
    <div className={twMerge(clsx(base, variants[variant], className))} {...props}>
      {children}
    </div>
  );
};

export const StreakBadge: React.FC<{ streak: number; className?: string }> = ({ streak, className }) => {
  return (
    <Badge variant="streak" className={twMerge('gap-1', className)}>
      <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500 animate-pulse" />
      <span>{streak} day streak</span>
    </Badge>
  );
};
