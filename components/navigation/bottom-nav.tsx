'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, CheckSquare, Calendar as CalendarIcon, BarChart3, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BottomNavProps {
  onOpenCreateModal?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenCreateModal }) => {
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Habits', href: '/dashboard/habits', icon: CheckSquare },
    { name: 'Calendar', href: '/dashboard/calendar', icon: CalendarIcon },
    { name: 'Stats', href: '/dashboard/analytics', icon: BarChart3 },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-border bg-card/90 px-2 backdrop-blur-lg">
      {navItems.slice(0, 2).map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        const Icon = item.icon;

        return (
          <Link
            key={item.name}
            href={item.href}
            className={twMerge(
              clsx(
                'flex flex-col items-center justify-center gap-1 min-w-[64px] py-1 text-[11px] font-medium transition-colors',
                isActive ? 'text-brand-500 font-semibold' : 'text-muted-foreground hover:text-foreground'
              )
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.name}</span>
          </Link>
        );
      })}

      {/* Floating Center Quick Add Button */}
      <button
        onClick={onOpenCreateModal}
        className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white shadow-floating hover:bg-brand-600 active:scale-95 transition-all"
        aria-label="Create Habit"
      >
        <Plus className="h-6 w-6" />
      </button>

      {navItems.slice(2).map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        const Icon = item.icon;

        return (
          <Link
            key={item.name}
            href={item.href}
            className={twMerge(
              clsx(
                'flex flex-col items-center justify-center gap-1 min-w-[64px] py-1 text-[11px] font-medium transition-colors',
                isActive ? 'text-brand-500 font-semibold' : 'text-muted-foreground hover:text-foreground'
              )
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
};
