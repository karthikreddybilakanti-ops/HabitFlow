'use client';

import React, { useState, useEffect } from 'react';
import { Download, Upload, RefreshCw, Filter, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HabitStore } from '@/lib/storage/store';
import { Habit, HabitCompletion, Category } from '@/types/habit';
import { useToast } from '@/components/ui/toast';
import { format, parseISO } from 'date-fns';

export default function HistoryPage() {
  const { showToast } = useToast();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Filters
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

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

  const habitMap = new Map<string, Habit>();
  habits.forEach((h) => habitMap.set(h.id, h));

  const filteredCompletions = completions
    .filter((c) => {
      if (selectedHabitId !== 'all' && c.habit_id !== selectedHabitId) return false;
      if (selectedStatus !== 'all' && c.status !== selectedStatus) return false;

      if (selectedCategoryId !== 'all') {
        const h = habitMap.get(c.habit_id);
        if (!h || h.category_id !== selectedCategoryId) return false;
      }
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleExportJSON = () => {
    const jsonStr = HabitStore.getInstance().exportData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitflow-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    showToast({ title: 'Exported habit data JSON' });
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = HabitStore.getInstance().importData(content);
      if (success) {
        showToast({ title: 'Successfully imported habit data!' });
      } else {
        showToast({ title: 'Failed to import JSON file format.' });
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all habit data to default demo seed? Current changes will be overwritten.')) {
      HabitStore.getInstance().resetDemoData();
      showToast({ title: 'Data reset to demo state.' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Completion History</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">
            Complete audit trail of all logged habit entries. Historical data is preserved permanently.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="outline" size="sm" onClick={handleExportJSON} className="gap-1.5 text-xs">
            <Download className="h-4 w-4" />
            <span>Export JSON</span>
          </Button>
          <label className="inline-flex items-center justify-center font-medium border border-border bg-background hover:bg-muted text-foreground h-8 px-3 text-xs gap-1.5 rounded-btn cursor-pointer shadow-subtle transition-all">
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            <Upload className="h-4 w-4" />
            <span>Import</span>
          </label>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border bg-card p-4 shadow-subtle">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Filter by Habit</label>
          <select
            value={selectedHabitId}
            onChange={(e) => setSelectedHabitId(e.target.value)}
            className="w-full rounded-btn border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-brand-500"
          >
            <option value="all">All Habits</option>
            {habits.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} {h.is_archived ? '(Archived)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Filter by Category</label>
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="w-full rounded-btn border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-brand-500"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Filter by Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full rounded-btn border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-brand-500"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="partial">Partial</option>
            <option value="missed">Missed</option>
            <option value="skipped">Skipped</option>
          </select>
        </div>
      </div>

      {/* History Log Table */}
      <div className="rounded-xl border border-border bg-card shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Habit</th>
                <th className="p-4">Logged Value</th>
                <th className="p-4">Status</th>
                <th className="p-4">Logged At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCompletions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-muted-foreground">
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">No activity yet</p>
                      <p className="text-xs">Complete a habit and your activity history will appear here.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCompletions.slice(0, 50).map((c) => {
                  const habit = habitMap.get(c.habit_id);
                  return (
                    <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-semibold text-foreground">{c.date}</td>
                      <td className="p-4">
                        <div className="font-semibold text-foreground">{habit?.name || 'Unknown Habit'}</div>
                        {habit?.is_archived && <span className="text-[10px] text-muted-foreground">(Archived)</span>}
                      </td>
                      <td className="p-4 font-medium text-foreground">
                        {c.value} {habit?.unit || 'target'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-[11px] font-semibold ${
                            c.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : c.status === 'partial'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                              : 'bg-muted text-muted-foreground border border-border'
                          }`}
                        >
                          {c.status === 'completed' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          <span className="capitalize">{c.status}</span>
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {c.completed_at ? format(parseISO(c.completed_at), 'p') : '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
