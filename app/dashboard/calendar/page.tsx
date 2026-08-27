'use client';

import React, { useState, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  getDaysInMonth, 
  startOfMonth, 
  getDay, 
  parseISO 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { HabitStore } from '@/lib/storage/store';
import { getCalendarData } from '@/lib/analytics/analytics-engine';
import { Habit, HabitCompletion } from '@/types/habit';
import { CalendarDayData } from '@/types/analytics';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [selectedDay, setSelectedDay] = useState<CalendarDayData | null>(null);

  useEffect(() => {
    const store = HabitStore.getInstance();
    const update = () => {
      setHabits(store.getHabits());
      setCompletions(store.getCompletions());
    };
    update();
    return store.subscribe(update);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const calendarDays = getCalendarData(habits, completions, year, month);

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  // Determine starting blank slots for month grid
  const firstDayOfMonth = startOfMonth(currentDate);
  const startDayOfWeek = (getDay(firstDayOfMonth) + 6) % 7; // Monday start offset (0 = Mon, ..., 6 = Sun)

  const dayHeaders = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Consistency Calendar</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">
            Historical completion intensity map. Click any date to view detailed habit activity.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button variant="outline" size="sm" onClick={handlePrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-bold text-foreground min-w-[120px] text-center uppercase tracking-wider">
            {format(currentDate, 'MMMM yyyy')}
          </span>
          <Button variant="outline" size="sm" onClick={handleNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-4 text-xs text-muted-foreground font-medium">
        <span>Intensity:</span>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs bg-muted border border-border" />
          <span>No activity</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs bg-brand-500/30" />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs bg-brand-500/70" />
          <span>Partial</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs bg-brand-500" />
          <span>100% Perfect</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-subtle">
        {/* Day Header Row */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-muted-foreground pb-4 border-b border-border">
          {dayHeaders.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Day Cells Grid */}
        <div className="grid grid-cols-7 gap-2 pt-4">
          {/* Empty offset cells */}
          {Array.from({ length: startDayOfWeek }).map((_, idx) => (
            <div key={`blank-${idx}`} className="h-16 sm:h-24 rounded-btn bg-transparent" />
          ))}

          {/* Actual Month Days */}
          {calendarDays.map((dayData) => {
            const dayNum = parseISO(dayData.date).getDate();

            let bgClass = 'bg-muted/40 border-border text-muted-foreground';
            if (dayData.intensity === 'perfect') {
              bgClass = 'bg-brand-500 text-white shadow-subtle border-brand-600';
            } else if (dayData.intensity === 'high') {
              bgClass = 'bg-brand-500/80 text-white border-brand-500';
            } else if (dayData.intensity === 'medium') {
              bgClass = 'bg-brand-500/40 text-foreground border-brand-500/40';
            } else if (dayData.intensity === 'low') {
              bgClass = 'bg-brand-500/20 text-foreground border-brand-500/20';
            }

            return (
              <button
                key={dayData.date}
                onClick={() => setSelectedDay(dayData)}
                className={`group flex h-16 sm:h-24 flex-col justify-between rounded-btn border p-2 text-left transition-all hover:scale-[1.02] hover:shadow-card focus:outline-none ${bgClass}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs sm:text-sm font-bold">{dayNum}</span>
                  {dayData.completionRate > 0 && (
                    <span className="text-[10px] font-extrabold opacity-90">{dayData.completionRate}%</span>
                  )}
                </div>

                {dayData.totalScheduled > 0 && (
                  <div className="text-[10px] opacity-80 truncate">
                    {dayData.totalCompleted}/{dayData.totalScheduled} habits
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail Modal */}
      <Modal
        isOpen={!!selectedDay}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? format(parseISO(selectedDay.date), 'EEEE, MMMM d, yyyy') : ''}
        description={
          selectedDay
            ? `${selectedDay.totalCompleted} of ${selectedDay.totalScheduled} habits completed (${selectedDay.completionRate}%)`
            : ''
        }
      >
        <div className="space-y-3 pt-2">
          {selectedDay?.habits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No habits were scheduled for this day.</p>
          ) : (
            selectedDay?.habits.map((h) => (
              <div
                key={h.habitId}
                className="flex items-center justify-between rounded-btn border border-border p-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  {h.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-muted-foreground/40" />
                  )}
                  <span className={h.status === 'completed' ? 'font-semibold text-foreground' : 'text-muted-foreground'}>
                    {h.habitName}
                  </span>
                </div>

                <div className="text-xs text-muted-foreground font-medium">
                  {h.value} / {h.target} {h.unit || ''}
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
