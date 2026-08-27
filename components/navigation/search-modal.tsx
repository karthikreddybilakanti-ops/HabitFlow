'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, BookOpen, Dumbbell, Sparkles, Code, Sun, CheckCircle2, ChevronRight } from 'lucide-react';
import { Modal } from '../ui/modal';
import { HabitStore } from '@/lib/storage/store';
import { Habit } from '@/types/habit';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [habits, setHabits] = useState<Habit[]>([]);

  useEffect(() => {
    if (isOpen) {
      setHabits(HabitStore.getInstance().getHabits());
    }
  }, [isOpen]);

  const filteredHabits = habits.filter((h) =>
    h.name.toLowerCase().includes(query.toLowerCase()) ||
    (h.description && h.description.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="p-2 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search habits..."
            className="w-full rounded-btn border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            autoFocus
          />
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1">
          {filteredHabits.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No habits found matching "{query}".
            </div>
          ) : (
            filteredHabits.map((habit) => (
              <Link
                key={habit.id}
                href={`/dashboard/habits/${habit.id}`}
                onClick={onClose}
                className="flex items-center justify-between rounded-btn p-3 text-sm hover:bg-muted/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-xs text-white"
                    style={{ backgroundColor: habit.color }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{habit.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {habit.target} {habit.unit || 'times'} • {habit.type}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
