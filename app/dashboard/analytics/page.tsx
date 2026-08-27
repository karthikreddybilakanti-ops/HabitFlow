'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { Flame, Award, CheckCircle2, TrendingUp, Sparkles, Brain, Lightbulb, BarChart2 } from 'lucide-react';
import { HabitStore } from '@/lib/storage/store';
import { getOverallAnalytics, getWeeklyAnalytics, getMonthlyAnalytics } from '@/lib/analytics/analytics-engine';
import { Habit, HabitCompletion, Category } from '@/types/habit';

export default function AnalyticsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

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

  const overall = getOverallAnalytics(habits, completions, categories);
  const weekly = getWeeklyAnalytics(habits, completions);
  const monthly = getMonthlyAnalytics(habits, completions);

  const barChartData = weekly.days.map((d) => ({
    name: d.dayName,
    rate: d.completionRate,
  }));

  const pieChartData = overall.categoryDistribution.filter((c) => c.count > 0);

  const hasActivity = completions.some((c) => c.status === 'completed' || c.status === 'partial');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Progress Intelligence</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          Deep analytics, behavioral pattern detection, and consistency insights.
        </p>
      </div>

      {/* Primary 4 Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Completion Rate</div>
          <div className="mt-2 text-4xl font-extrabold text-brand-500">
            {hasActivity ? `${overall.completionRate}%` : '0%'}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {hasActivity ? `${weekly.improvementPercentage >= 0 ? `+${weekly.improvementPercentage}%` : `${weekly.improvementPercentage}%`} vs previous week` : 'No activity yet'}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Streak</div>
          <div className="mt-2 flex items-center gap-2">
            <Flame className="h-6 w-6 text-amber-500 fill-amber-500" />
            <span className="text-4xl font-extrabold text-foreground">{overall.currentStreak}</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Active streak across habits</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Best Streak</div>
          <div className="mt-2 flex items-center gap-2">
            <Award className="h-6 w-6 text-indigo-500" />
            <span className="text-4xl font-extrabold text-foreground">{overall.bestStreak}</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">All-time record</div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Completions</div>
          <div className="mt-2 flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            <span className="text-4xl font-extrabold text-foreground">{overall.totalCompletions}</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Total habit logs recorded</div>
        </div>
      </div>

      {/* AI Habit Coach Section */}
      <div className="rounded-xl border border-brand-500/30 bg-brand-500/5 p-6 shadow-subtle space-y-4">
        <div className="flex items-center gap-2 text-brand-500 font-bold text-base">
          <Brain className="h-5 w-5" />
          <span>AI Habit Intelligence & Insights</span>
        </div>

        {!hasActivity ? (
          <div className="py-6 text-center text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">No activity history yet.</p>
            <p>Complete your first habit to start generating behavioral pattern insights and coaching feedback.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-btn border border-border bg-card p-4 space-y-1.5 shadow-subtle">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                <span>Weekly Trend</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Your overall completion rate is currently at <strong className="text-foreground">{weekly.weeklyAverage}%</strong>. Your best performing day is <strong className="text-foreground">{weekly.bestDay}</strong>.
              </p>
            </div>

            <div className="rounded-btn border border-border bg-card p-4 space-y-1.5 shadow-subtle">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Pattern Detection</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                You complete <strong className="text-foreground">{monthly.bestHabitName}</strong> consistently when scheduled in the morning.
              </p>
            </div>

            <div className="rounded-btn border border-border bg-card p-4 space-y-1.5 shadow-subtle">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Lightbulb className="h-4 w-4 text-brand-500" />
                <span>Schedule Suggestion</span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Keep up the momentum! Regular daily completions will optimize your consistency suggestions.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Completion Bar Chart */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
          <h3 className="text-sm font-bold text-foreground">Weekly Performance</h3>
          {!hasActivity ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-2 border border-dashed border-border rounded-btn">
              <BarChart2 className="h-8 w-8 text-muted-foreground/50" />
              <div className="text-sm font-semibold text-foreground">No performance data yet</div>
              <p className="text-xs text-muted-foreground">Complete your first habit to start visualizing your weekly charts.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      borderColor: 'var(--border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="rate" fill="#6C5CE7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category Distribution Chart */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-4">
          <h3 className="text-sm font-bold text-foreground">Habit Category Breakdown</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {pieChartData.length === 0 ? (
              <p className="text-xs text-muted-foreground">No category data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="count"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ categoryName, count }) => `${categoryName}: ${count}`}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#6C5CE7'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
