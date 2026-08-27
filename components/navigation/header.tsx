'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Sun, Moon, LogOut, User as UserIcon, Settings as SettingsIcon, ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '../ui/button';
import { SearchModal } from './search-modal';
import { useAuth } from '@/lib/auth/auth-context';
import { getInitials } from '@/lib/utils/initials';
import { HabitStore } from '@/lib/storage/store';

export const Header: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [profileName, setProfileName] = useState<string>('');

  useEffect(() => {
    const store = HabitStore.getInstance();
    const updateName = () => {
      const p = store.getProfile();
      setProfileName(user?.name || p.name || 'User');
    };
    updateName();
    return store.subscribe(updateName);
  }, [user]);

  const initials = getInitials(profileName);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-background/80 px-4 md:px-8 backdrop-blur-md">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-foreground tracking-tight hover:opacity-90 transition-opacity">
            <span className="flex h-8 w-8 items-center justify-center rounded-btn bg-brand-500 text-white shadow-subtle">
              ✦
            </span>
            <span>HabitFlow</span>
          </Link>
        </div>

        {/* Global Search Bar Trigger */}
        <div className="hidden sm:flex flex-1 max-w-md mx-8">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex h-9 w-full items-center justify-between rounded-btn border border-border bg-card px-3 text-sm text-muted-foreground shadow-subtle hover:border-brand-500/40 hover:text-foreground transition-all"
          >
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span>Search habits, categories...</span>
            </div>
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              <span className="text-xs">⌘</span>K
            </kbd>
          </button>
        </div>

        {/* Right Action Icons & Dynamic Profile Menu */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSearchOpen(true)}
            className="sm:hidden text-muted-foreground"
          >
            <Search className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* Profile Dropdown */}
          <div className="relative pl-2 border-l border-border">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 rounded-btn p-1 hover:bg-muted transition-colors focus:outline-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/10 text-brand-500 font-bold text-xs border border-brand-500/20">
                {initials}
              </div>
              <span className="hidden md:inline text-xs font-semibold text-foreground max-w-[120px] truncate">
                {profileName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>

            {isProfileMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setIsProfileMenuOpen(false)} />
                <div className="absolute right-0 z-30 mt-2 w-48 rounded-btn border border-border bg-card p-1 shadow-floating text-xs">
                  <div className="px-3 py-2 border-b border-border">
                    <div className="font-bold text-foreground truncate">{profileName}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{user?.email || 'user@habitracker.app'}</div>
                  </div>

                  <Link
                    href="/dashboard/settings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-xs px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground mt-1"
                  >
                    <SettingsIcon className="h-3.5 w-3.5" />
                    <span>Settings & Profile</span>
                  </Link>

                  <div className="my-1 border-t border-border" />

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xs px-3 py-2 text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};
