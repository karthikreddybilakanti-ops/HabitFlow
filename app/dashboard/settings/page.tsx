'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { User, Shield, RefreshCw, Moon, Sun, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HabitStore } from '@/lib/storage/store';
import { useToast } from '@/components/ui/toast';
import { useAuth } from '@/lib/auth/auth-context';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [timezone, setTimezone] = useState('');

  useEffect(() => {
    const store = HabitStore.getInstance();
    const p = store.getProfile();
    setName(user?.name || p.name || 'Rahul');
    setTimezone(user?.timezone || p.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await updateProfile({ name: name.trim(), timezone: timezone.trim() });
    HabitStore.getInstance().saveProfile({ name: name.trim(), timezone: timezone.trim() });
    showToast({ title: 'Profile settings saved!', description: `Display name updated to ${name.trim()}` });
  };

  const handleReset = () => {
    if (window.confirm('Reset habit data to initial state?')) {
      HabitStore.getInstance().resetDemoData();
      showToast({ title: 'Application data reset to default seed' });
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Settings & Preferences</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          Manage your account profile, timezone, theme preferences, and data privacy.
        </p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
        <div className="flex items-center gap-2 font-bold text-base text-foreground pb-2 border-b border-border">
          <User className="h-5 w-5 text-brand-500" />
          <span>Profile Information</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Kumar"
              required
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Timezone</label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="e.g. UTC, Asia/Kolkata, America/New_York"
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <Button type="submit" size="sm">
          Save Profile
        </Button>
      </form>

      {/* Theme Preference */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
        <div className="flex items-center gap-2 font-bold text-base text-foreground pb-2 border-b border-border">
          <Sun className="h-5 w-5 text-brand-500" />
          <span>Theme & Appearance</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex flex-col items-center gap-2 rounded-btn border p-3 text-xs font-semibold transition-colors ${
              theme === 'light'
                ? 'border-brand-500 bg-brand-500/10 text-brand-500'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
            }`}
          >
            <Sun className="h-5 w-5" />
            <span>Light</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex flex-col items-center gap-2 rounded-btn border p-3 text-xs font-semibold transition-colors ${
              theme === 'dark'
                ? 'border-brand-500 bg-brand-500/10 text-brand-500'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
            }`}
          >
            <Moon className="h-5 w-5" />
            <span>Dark</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('system')}
            className={`flex flex-col items-center gap-2 rounded-btn border p-3 text-xs font-semibold transition-colors ${
              theme === 'system'
                ? 'border-brand-500 bg-brand-500/10 text-brand-500'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
            }`}
          >
            <Monitor className="h-5 w-5" />
            <span>System</span>
          </button>
        </div>
      </div>

      {/* Data Privacy & Reset */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
        <div className="flex items-center gap-2 font-bold text-base text-foreground pb-2 border-b border-border">
          <Shield className="h-5 w-5 text-brand-500" />
          <span>Data Control & Privacy</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-foreground">Reset Application Data</div>
            <div className="text-xs text-muted-foreground">
              Restore sample data and reset local state to initial defaults.
            </div>
          </div>

          <Button variant="destructive" size="sm" onClick={handleReset} className="gap-1.5 self-start sm:self-auto">
            <RefreshCw className="h-4 w-4" />
            <span>Reset Demo Data</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
