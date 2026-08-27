'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar as CalendarIcon, 
  BarChart3, 
  History as HistoryIcon, 
  Target, 
  Settings as SettingsIcon,
  Flame,
  Plus
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Button } from '../ui/button';

interface SidebarProps {
  onOpenCreateModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenCreateModal }) => {
  const pathname = usePathname();

  const navigationSections = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Habits', href: '/dashboard/habits', icon: CheckSquare },
        { name: 'Calendar', href: '/dashboard/calendar', icon: CalendarIcon },
        { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'Personal',
      items: [
        { name: 'History', href: '/dashboard/history', icon: HistoryIcon },
        { name: 'Goals', href: '/dashboard/goals', icon: Target },
      ],
    },
    {
      title: 'System',
      items: [
        { name: 'Settings', href: '/dashboard/settings', icon: SettingsIcon },
      ],
    },
  ];

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card/50 p-4 min-h-[calc(100vh-4rem)]">
      <div className="mb-6">
        <Button
          onClick={onOpenCreateModal}
          className="w-full justify-start gap-2 shadow-subtle text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>New Habit</span>
        </Button>
      </div>

      <div className="flex-1 space-y-6">
        {navigationSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <h4 className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              {section.title}
            </h4>
            <div className="mt-2 space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={twMerge(
                      clsx(
                        'flex items-center gap-3 rounded-btn px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-brand-500/10 text-brand-500 dark:bg-brand-500/20'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )
                    )}
                  >
                    <Icon className={clsx('h-4 w-4 shrink-0', isActive ? 'text-brand-500' : 'text-muted-foreground')} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Motivation Card */}
      <div className="mt-auto rounded-lg border border-brand-500/20 bg-brand-500/5 p-4">
        <div className="flex items-center gap-2 text-brand-500 font-semibold text-xs mb-1">
          <Flame className="h-4 w-4 fill-brand-500" />
          <span>Consistency Engine</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          "Less tracking. More progress." Build daily momentum one clean step at a time.
        </p>
      </div>
    </aside>
  );
};
