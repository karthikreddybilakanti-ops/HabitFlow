'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../ui/modal';
import { Button } from '../ui/button';
import { HabitStore } from '@/lib/storage/store';
import { HabitType, ScheduleType } from '@/types/habit';
import { Plus, Trash2, ChevronDown } from 'lucide-react';
import { useToast } from '../ui/toast';

const habitSchema = z.object({
  name: z.string().min(1, 'Habit name is required').max(100),
  description: z.string().optional(),
  type: z.enum(['binary', 'numeric', 'duration', 'checklist']),
  category_id: z.string().optional(),
  target: z.number().min(1, 'Target must be at least 1'),
  unit: z.string().optional(),
  schedule_type: z.enum(['everyday', 'weekdays', 'weekends', 'specific_days', 'x_per_week', 'custom']),
  reminder_time: z.string().optional(),
  color: z.string().optional(),
});

type HabitFormData = z.infer<typeof habitSchema>;

interface CreateHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateHabitModal: React.FC<CreateHabitModalProps> = ({ isOpen, onClose }) => {
  const { showToast } = useToast();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [checklistTexts, setChecklistTexts] = useState<string[]>(['Step 1', 'Step 2']);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<HabitFormData>({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      name: '',
      type: 'binary',
      target: 1,
      unit: '',
      schedule_type: 'everyday',
      reminder_time: '20:00',
      color: '#6C5CE7',
      category_id: 'cat-personal',
    },
  });

  const habitType = watch('type');
  const scheduleType = watch('schedule_type');

  const categories = HabitStore.getInstance().getCategories();

  const handleAddChecklistStep = () => {
    setChecklistTexts([...checklistTexts, `Step ${checklistTexts.length + 1}`]);
  };

  const handleRemoveChecklistStep = (index: number) => {
    setChecklistTexts(checklistTexts.filter((_, i) => i !== index));
  };

  const handleToggleDay = (dayIndex: number) => {
    if (selectedDays.includes(dayIndex)) {
      setSelectedDays(selectedDays.filter((d) => d !== dayIndex));
    } else {
      setSelectedDays([...selectedDays, dayIndex].sort());
    }
  };

  const onSubmit = (data: HabitFormData) => {
    try {
      const checklistItems =
        data.type === 'checklist'
          ? checklistTexts.map((text, idx) => ({
              id: `item-${Date.now()}-${idx}`,
              text,
              completed: false,
            }))
          : null;

      HabitStore.getInstance().addHabit({
        name: data.name,
        description: data.description || '',
        type: data.type as HabitType,
        category_id: data.category_id || 'cat-personal',
        icon: 'CheckCircle2',
        color: data.color || '#6C5CE7',
        target: data.type === 'checklist' ? checklistTexts.length : data.target,
        unit: data.unit || (data.type === 'numeric' ? 'pages' : data.type === 'duration' ? 'minutes' : ''),
        checklist_items: checklistItems,
        reminder_time: data.reminder_time || null,
        start_date: new Date().toISOString().split('T')[0],
        is_archived: false,
        schedule: {
          schedule_type: data.schedule_type as ScheduleType,
          days_of_week: data.schedule_type === 'specific_days' ? selectedDays : [0, 1, 2, 3, 4, 5, 6],
          frequency: 7,
        },
      });

      showToast({ title: `Habit "${data.name}" created!` });
      reset();
      onClose();
    } catch (err) {
      console.error('Failed to create habit:', err);
    }
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a new habit" maxWidth="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        {/* Habit Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            What do you want to do?
          </label>
          <input
            {...register('name')}
            placeholder="e.g. Read 20 pages, Meditate, Exercise"
            className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
          {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
        </div>

        {/* Habit Type */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'binary', label: 'Simple Yes/No' },
            { id: 'numeric', label: 'Numeric Goal' },
            { id: 'duration', label: 'Duration' },
            { id: 'checklist', label: 'Checklist' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setValue('type', t.id as HabitType)}
              className={`rounded-btn border p-2 text-center text-xs font-medium transition-colors ${
                habitType === t.id
                  ? 'border-brand-500 bg-brand-500/10 text-brand-500'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Dynamic Inputs based on type */}
        {(habitType === 'numeric' || habitType === 'duration') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Daily Target</label>
              <input
                type="number"
                {...register('target', { valueAsNumber: true })}
                className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Unit</label>
              <input
                {...register('unit')}
                placeholder={habitType === 'numeric' ? 'pages, glasses' : 'minutes, hours'}
                className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>
        )}

        {/* Checklist Step Builder */}
        {habitType === 'checklist' && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">Checklist Steps</label>
            {checklistTexts.map((text, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => {
                    const copy = [...checklistTexts];
                    copy[idx] = e.target.value;
                    setChecklistTexts(copy);
                  }}
                  className="flex-1 rounded-btn border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveChecklistStep(idx)}
                  className="p-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddChecklistStep}
              className="w-full text-xs gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Step
            </Button>
          </div>
        )}

        {/* Schedule */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            How often?
          </label>
          <select
            {...register('schedule_type')}
            className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
          >
            <option value="everyday">Every day</option>
            <option value="weekdays">Weekdays (Mon - Fri)</option>
            <option value="weekends">Weekends (Sat - Sun)</option>
            <option value="specific_days">Specific days of week</option>
          </select>
        </div>

        {/* Specific Days Picker */}
        {scheduleType === 'specific_days' && (
          <div className="flex justify-between gap-1 pt-1">
            {dayLabels.map((label, idx) => {
              const isSel = selectedDays.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleToggleDay(idx)}
                  className={`h-9 w-9 rounded-full text-xs font-semibold transition-colors ${
                    isSel
                      ? 'bg-brand-500 text-white'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Category & Reminder */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Category</label>
            <select
              {...register('category_id')}
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Reminder</label>
            <input
              type="time"
              {...register('reminder_time')}
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Advanced Accordion */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1 text-xs font-medium text-brand-500 hover:underline pt-1"
          >
            <span>Advanced options</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-3 rounded-btn border border-border bg-muted/30 p-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Description / Motivation</label>
                <textarea
                  {...register('description')}
                  rows={2}
                  placeholder="Why is this habit important to you?"
                  className="w-full rounded-btn border border-border bg-background p-2 text-xs outline-none focus:border-brand-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create Habit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
