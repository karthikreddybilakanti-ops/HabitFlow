import { Habit, Category, HabitCompletion, Goal, UserProfile } from '@/types/habit';
import { DEFAULT_CATEGORIES, getStarterHabits, getStarterGoals } from './initial-data';
import { format } from 'date-fns';

export class HabitStore {
  private static instance: HabitStore;
  private listeners: Set<() => void> = new Set();

  private currentUserId: string = 'user-demo';
  private habits: Habit[] = [];
  private completions: HabitCompletion[] = [];
  private categories: Category[] = [];
  private goals: Goal[] = [];
  private profile: UserProfile = {
    id: 'user-demo',
    user_id: 'user-demo',
    name: 'User',
    email: 'user@habitracker.app',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    theme: 'light',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  private constructor() {
    // Lazy initialized on user context set
  }

  public static getInstance(): HabitStore {
    if (!HabitStore.instance) {
      HabitStore.instance = new HabitStore();
    }
    return HabitStore.instance;
  }

  /**
   * Sets the active user context and loads user-isolated data.
   */
  public setUserContext(userId: string, name?: string, email?: string): void {
    this.currentUserId = userId;
    this.loadUserData(userId, name, email);
    this.notify();
  }

  private getStorageKeys(userId: string) {
    return {
      HABITS: `habitracker_habits_${userId}`,
      COMPLETIONS: `habitracker_completions_${userId}`,
      CATEGORIES: `habitracker_categories_${userId}`,
      GOALS: `habitracker_goals_${userId}`,
      PROFILE: `habitracker_profile_${userId}`,
    };
  }

  private loadUserData(userId: string, defaultName?: string, defaultEmail?: string): void {
    if (typeof window === 'undefined') return;

    const keys = this.getStorageKeys(userId);

    try {
      const storedProfile = localStorage.getItem(keys.PROFILE);
      if (storedProfile) {
        this.profile = JSON.parse(storedProfile);
      } else {
        this.profile = {
          id: userId,
          user_id: userId,
          name: defaultName || 'User',
          email: defaultEmail || `${userId}@habitracker.app`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          theme: 'light',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        this.saveProfile(this.profile);
      }

      const storedHabits = localStorage.getItem(keys.HABITS);
      if (storedHabits) {
        this.habits = JSON.parse(storedHabits);
      } else {
        // Initialize starter habits ONCE for new user with 0 completions
        this.habits = getStarterHabits(userId);
        this.saveHabits();
      }

      const storedCompletions = localStorage.getItem(keys.COMPLETIONS);
      if (storedCompletions) {
        this.completions = JSON.parse(storedCompletions);
      } else {
        // Brand-new users start with ZERO completions
        this.completions = [];
        this.saveCompletions();
      }

      const storedCategories = localStorage.getItem(keys.CATEGORIES);
      if (storedCategories) {
        this.categories = JSON.parse(storedCategories);
      } else {
        this.categories = DEFAULT_CATEGORIES;
        this.saveCategories();
      }

      const storedGoals = localStorage.getItem(keys.GOALS);
      if (storedGoals) {
        this.goals = JSON.parse(storedGoals);
      } else {
        // Starter goals start at 0 progress
        this.goals = getStarterGoals(userId);
        this.saveGoals();
      }
    } catch (e) {
      console.error('Error loading user data:', e);
      this.habits = getStarterHabits(userId);
      this.completions = [];
      this.categories = DEFAULT_CATEGORIES;
      this.goals = getStarterGoals(userId);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  private saveHabits(): void {
    if (typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.HABITS, JSON.stringify(this.habits));
    }
    this.notify();
  }

  private saveCompletions(): void {
    if (typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.COMPLETIONS, JSON.stringify(this.completions));
    }
    this.recalculateGoalProgress();
    this.notify();
  }

  private saveCategories(): void {
    if (typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.CATEGORIES, JSON.stringify(this.categories));
    }
    this.notify();
  }

  private saveGoals(): void {
    if (typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.GOALS, JSON.stringify(this.goals));
    }
    this.notify();
  }

  public saveProfile(profileData: Partial<UserProfile>): void {
    this.profile = {
      ...this.profile,
      ...profileData,
      updated_at: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.PROFILE, JSON.stringify(this.profile));
    }
    this.notify();
  }

  /**
   * Recalculates goal progress automatically based on real completions.
   */
  private recalculateGoalProgress(): void {
    if (this.goals.length === 0) return;

    let goalsUpdated = false;

    this.goals = this.goals.map((goal) => {
      if (!goal.habit_id) return goal;

      const habit = this.getHabit(goal.habit_id);
      if (!habit) return goal;

      const habitCompletions = this.completions.filter(
        (c) => c.habit_id === goal.habit_id && (c.status === 'completed' || c.status === 'partial')
      );

      let newValue = 0;
      if (habit.type === 'numeric' || habit.type === 'duration') {
        newValue = habitCompletions.reduce((acc, curr) => acc + (curr.value || 0), 0);
      } else {
        // For binary/checklist habits, count days completed
        newValue = habitCompletions.filter((c) => c.status === 'completed').length;
      }

      if (goal.current_value !== newValue) {
        goalsUpdated = true;
        return { ...goal, current_value: newValue, updated_at: new Date().toISOString() };
      }

      return goal;
    });

    if (goalsUpdated && typeof window !== 'undefined') {
      const keys = this.getStorageKeys(this.currentUserId);
      localStorage.setItem(keys.GOALS, JSON.stringify(this.goals));
    }
  }

  // Getters
  public getHabits(): Habit[] {
    return [...this.habits].sort((a, b) => a.order - b.order);
  }

  public getHabit(id: string): Habit | undefined {
    return this.habits.find((h) => h.id === id);
  }

  public getCompletions(): HabitCompletion[] {
    return [...this.completions];
  }

  public getCategories(): Category[] {
    return [...this.categories];
  }

  public getGoals(): Goal[] {
    return [...this.goals];
  }

  public getProfile(): UserProfile {
    return { ...this.profile };
  }

  // Mutations
  public addHabit(habitData: Omit<Habit, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'order'>): Habit {
    const newHabit: Habit = {
      ...habitData,
      id: `habit-${Date.now()}`,
      user_id: this.currentUserId,
      order: this.habits.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.habits.push(newHabit);
    this.saveHabits();
    return newHabit;
  }

  public updateHabit(id: string, habitData: Partial<Habit>): Habit | undefined {
    const index = this.habits.findIndex((h) => h.id === id);
    if (index === -1) return undefined;

    this.habits[index] = {
      ...this.habits[index],
      ...habitData,
      updated_at: new Date().toISOString(),
    };
    this.saveHabits();
    return this.habits[index];
  }

  public archiveHabit(id: string): void {
    this.updateHabit(id, { is_archived: true });
  }

  public deleteHabit(id: string): void {
    this.habits = this.habits.filter((h) => h.id !== id);
    this.saveHabits();
  }

  public duplicateHabit(id: string): Habit | undefined {
    const original = this.getHabit(id);
    if (!original) return undefined;

    return this.addHabit({
      ...original,
      name: `${original.name} (Copy)`,
      is_archived: false,
    });
  }

  // Completions
  public toggleCompletion(
    habitId: string, 
    dateStr: string = format(new Date(), 'yyyy-MM-dd'),
    customValue?: number
  ): { completion: HabitCompletion; isNew: boolean; previousCompletion?: HabitCompletion } {
    const habit = this.getHabit(habitId);
    const existingIndex = this.completions.findIndex(
      (c) => c.habit_id === habitId && c.date === dateStr
    );

    let previousCompletion: HabitCompletion | undefined;
    let completion: HabitCompletion;
    let isNew = false;

    if (existingIndex !== -1) {
      previousCompletion = { ...this.completions[existingIndex] };
      const current = this.completions[existingIndex];

      if (current.status === 'completed') {
        // Toggle off
        this.completions.splice(existingIndex, 1);
        completion = {
          ...current,
          status: 'missed',
          value: 0,
        };
      } else {
        // Toggle on
        const targetValue = customValue !== undefined ? customValue : (habit?.target || 1);
        this.completions[existingIndex] = {
          ...current,
          status: 'completed',
          value: targetValue,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        completion = this.completions[existingIndex];
      }
    } else {
      isNew = true;
      const targetValue = customValue !== undefined ? customValue : (habit?.target || 1);
      completion = {
        id: `comp-${habitId}-${dateStr}`,
        habit_id: habitId,
        date: dateStr,
        status: 'completed',
        value: targetValue,
        completed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.completions.push(completion);
    }

    this.saveCompletions();
    return { completion, isNew, previousCompletion };
  }

  public undoCompletion(habitId: string, dateStr: string, previous?: HabitCompletion): void {
    const index = this.completions.findIndex((c) => c.habit_id === habitId && c.date === dateStr);

    if (previous) {
      if (index !== -1) {
        this.completions[index] = previous;
      } else {
        this.completions.push(previous);
      }
    } else {
      if (index !== -1) {
        this.completions.splice(index, 1);
      }
    }
    this.saveCompletions();
  }

  public updateCompletionValue(habitId: string, dateStr: string, value: number, note?: string): void {
    const habit = this.getHabit(habitId);
    const index = this.completions.findIndex((c) => c.habit_id === habitId && c.date === dateStr);
    const target = habit?.target || 1;

    let status: HabitCompletion['status'] = 'completed';
    if (value <= 0) status = 'missed';
    else if (value < target) status = 'partial';

    if (index !== -1) {
      this.completions[index] = {
        ...this.completions[index],
        value,
        status,
        note: note !== undefined ? note : this.completions[index].note,
        completed_at: status !== 'missed' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };
    } else {
      this.completions.push({
        id: `comp-${habitId}-${dateStr}`,
        habit_id: habitId,
        date: dateStr,
        status,
        value,
        note,
        completed_at: status !== 'missed' ? new Date().toISOString() : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    this.saveCompletions();
  }

  public exportData(): string {
    return JSON.stringify(
      {
        habits: this.habits,
        completions: this.completions,
        categories: this.categories,
        goals: this.goals,
        profile: this.profile,
        exportDate: new Date().toISOString(),
      },
      null,
      2
    );
  }

  public importData(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.habits && Array.isArray(parsed.habits)) {
        this.habits = parsed.habits;
        this.completions = parsed.completions || [];
        if (parsed.categories) this.categories = parsed.categories;
        if (parsed.goals) this.goals = parsed.goals;
        this.saveHabits();
        this.saveCompletions();
        this.saveCategories();
        this.saveGoals();
        return true;
      }
    } catch (e) {
      console.error('Import error:', e);
    }
    return false;
  }

  public resetDemoData(): void {
    this.habits = getStarterHabits(this.currentUserId);
    this.completions = [];
    this.categories = DEFAULT_CATEGORIES;
    this.goals = getStarterGoals(this.currentUserId);
    this.saveHabits();
    this.saveCompletions();
    this.saveCategories();
    this.saveGoals();
  }
}
