'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Calendar, 
  ShieldCheck, 
  Zap, 
  BarChart3 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth/auth-context';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 lg:px-12 backdrop-blur-md">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-btn bg-brand-500 text-white shadow-subtle">
            ✦
          </span>
          <span>HabitFlow</span>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/dashboard">
              <Button size="sm" className="gap-2 shadow-subtle">
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="gap-1.5 shadow-subtle">
                  <span>Start Tracking</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 px-6 lg:px-12 max-w-7xl mx-auto w-full text-center lg:text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 border border-brand-500/20 px-3.5 py-1 text-xs font-semibold text-brand-500">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Minimal SaaS • Personal Wellness • Progress Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
              Build better days, <br />
              <span className="text-brand-500">one habit at a time.</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed mx-auto lg:mx-0">
              Track your habits effortlessly, understand your underlying consistency patterns, and build daily momentum without unnecessary pressure.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start pt-2">
              <Link href={user ? "/dashboard" : "/signup"} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 shadow-floating text-base px-8 h-12">
                  <span>Start Tracking</span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href={user ? "/dashboard/analytics" : "/login"} className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-base h-12 px-6">
                  Explore Analytics
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-4 text-xs font-medium text-muted-foreground justify-center lg:justify-start">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Instant tracking
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-500" /> Private & local-first
              </span>
            </div>
          </div>

          {/* Hero Floating Product Visual (UI Doc Section 17) */}
          <div className="lg:col-span-5 relative flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-floating space-y-5 transform lg:rotate-1"
            >
              {/* Floating Streak Badge */}
              <div className="absolute -top-4 -right-4 flex items-center gap-1.5 rounded-full bg-amber-500 text-white px-3.5 py-1 text-xs font-bold shadow-floating">
                <Flame className="h-4 w-4 fill-white" />
                <span>21 Day Streak!</span>
              </div>

              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Today's Progress</div>
                  <div className="text-3xl font-extrabold text-foreground mt-1">84% CONSISTENCY</div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-btn border border-brand-500/30 bg-brand-500/10 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white text-xs">
                      ✓
                    </div>
                    <span className="font-semibold text-sm">Read 20 pages</span>
                  </div>
                  <span className="text-xs font-bold text-brand-500">Completed</span>
                </div>

                <div className="flex items-center justify-between rounded-btn border border-border bg-background p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-full border-2 border-muted-foreground/30" />
                    <span className="font-medium text-sm text-foreground">Exercise 30 mins</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Pending</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Philosophy Section: Track -> Visualize -> Understand -> Improve */}
      <section className="py-16 px-6 lg:px-12 bg-secondary/50 border-y border-border">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Track → Visualize → Understand → Improve
            </h2>
            <p className="text-sm text-muted-foreground">
              Designed around three daily questions: What do I need to do today? How am I doing? Am I becoming more consistent?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Track Effortlessly',
                desc: 'Single-click completions for binary, numeric, duration, and checklist habits.',
                icon: Zap,
              },
              {
                step: '02',
                title: 'Visualize Progress',
                desc: 'Dominant daily percentage cards and weekly overview progress bars.',
                icon: Calendar,
              },
              {
                step: '03',
                title: 'Understand Patterns',
                desc: 'AI habit coaching and category distribution insights.',
                icon: BarChart3,
              },
              {
                step: '04',
                title: 'Improve Daily',
                desc: 'Keep unbroken streak records and achieve 100% perfect days.',
                icon: TrendingUp,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="rounded-xl border border-border bg-card p-6 shadow-subtle space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-brand-500 font-mono">{item.step}</span>
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <footer className="mt-auto py-12 px-6 border-t border-border text-center text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <span>✦ HabitFlow</span>
            <span>— Less tracking. More progress.</span>
          </div>
          <div>© 2026 HabitFlow Inc. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
