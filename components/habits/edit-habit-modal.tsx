'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../ui/modal';
import { Button } from '../ui/button';
import { HabitStore } from '@/lib/storage/store';
import { Habit, ScheduleType } from '@/types/habit';
import { useToast } from '../ui/toast';

const editSchema = z.object({
  name: z.string().min(1, 'Habit name is required'),
  description: z.string().optional(),
  target: z.number().min(1),
  unit: z.string().optional(),
  schedule_type: z.enum(['everyday', 'weekdays', 'weekends', 'specific_days', 'x_per_week', 'custom']),
  reminder_time: z.string().optional(),
  category_id: z.string().optional(),
});

type EditFormData = z.infer<typeof editSchema>;

interface EditHabitModalProps {
  habit: Habit | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditHabitModal: React.FC<EditHabitModalProps> = ({ habit, isOpen, onClose }) => {
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
  });

  useEffect(() => {
    if (habit) {
      reset({
        name: habit.name,
        description: habit.description || '',
        target: habit.target,
        unit: habit.unit || '',
        schedule_type: habit.schedule?.schedule_type || 'everyday',
        reminder_time: habit.reminder_time || '',
        category_id: habit.category_id || 'cat-personal',
      });
    }
  }, [habit, reset]);

  if (!habit) return null;

  const categories = HabitStore.getInstance().getCategories();

  const onSubmit = (data: EditFormData) => {
    HabitStore.getInstance().updateHabit(habit.id, {
      name: data.name,
      description: data.description || null,
      target: data.target,
      unit: data.unit || null,
      reminder_time: data.reminder_time || null,
      category_id: data.category_id || null,
      schedule: {
        ...habit.schedule,
        schedule_type: data.schedule_type as ScheduleType,
      },
    });

    showToast({ title: `Updated ${data.name}` });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit ${habit.name}`}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Habit Name</label>
          <input
            {...register('name')}
            className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={2}
            className="w-full rounded-btn border border-border bg-background p-2 text-xs outline-none focus:border-brand-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Target</label>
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
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Schedule</label>
            <select
              {...register('schedule_type')}
              className="w-full rounded-btn border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              <option value="everyday">Every day</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
            </select>
          </div>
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
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
