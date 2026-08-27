'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/navigation/header';
import { Sidebar } from '@/components/navigation/sidebar';
import { BottomNav } from '@/components/navigation/bottom-nav';
import { ToastProvider } from '@/components/ui/toast';
import { CreateHabitModal } from '@/components/habits/create-habit-modal';
import { useAuth } from '@/lib/auth/auth-context';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-btn bg-brand-500 text-white font-bold text-lg animate-pulse">
            ✦
          </div>
          <span className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">Loading HabitFlow...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <Header />

        <div className="flex flex-1">
          <Sidebar onOpenCreateModal={() => setIsCreateModalOpen(true)} />

          <main className="flex-1 p-4 md:p-8 lg:p-10 pb-24 lg:pb-12 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </div>

        <BottomNav onOpenCreateModal={() => setIsCreateModalOpen(true)} />

        <CreateHabitModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </div>
    </ToastProvider>
  );
}
