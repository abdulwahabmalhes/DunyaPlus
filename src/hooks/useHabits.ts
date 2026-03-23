import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Habit {
    id: string;
    title: string;
    type: 'good' | 'bad';
    frequency: string;
    icon?: string;
    color?: string;
    target?: number;
    isArchived?: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface HabitLog {
    id: string;
    habitId: string;
    date: string;
    completed: boolean;
    notes?: string;
}

export function useHabits() {
    const { data: session } = useSession();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchHabits = useCallback(async () => {
        if (!session) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const res = await fetch('/api/habits');
            const data = await res.json();
            setHabits(data.habits || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    const fetchLogs = useCallback(async (date?: string) => {
        if (!session) return;
        try {
            const url = date ? `/api/habits/logs?date=${date}` : '/api/habits/logs';
            const res = await fetch(url);
            const data = await res.json();
            setHabitLogs(data.logs || []);
        } catch (err: any) {
            console.error('Fetch logs error:', err);
        }
    }, [session]);

    useEffect(() => {
        fetchHabits();
        fetchLogs();
    }, [fetchHabits, fetchLogs]);

    const addHabit = async (habitData: Omit<Habit, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/habits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(habitData),
            });
            const data = await res.json();
            setHabits(prev => [...prev, data.habit]);
            return data.habit;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateHabit = async (id: string, updates: Partial<Habit>) => {
        try {
            const res = await fetch(`/api/habits/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            const data = await res.json();
            setHabits(prev => prev.map(h => h.id === id ? data.habit : h));
            return data.habit;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteHabit = async (id: string) => {
        try {
            await fetch(`/api/habits/${id}`, { method: 'DELETE' });
            setHabits(prev => prev.filter(h => h.id !== id));
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const logHabit = async (habitId: string, date: string, completed: boolean, notes?: string) => {
        try {
            const res = await fetch('/api/habits/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ habitId, date, completed, notes }),
            });
            const data = await res.json();

            setHabitLogs(prev => {
                const existing = prev.find(l => l.habitId === habitId && l.date === date);
                if (existing) {
                    return prev.map(l => (l.habitId === habitId && l.date === date) ? data.log : l);
                }
                return [...prev, data.log];
            });

            return data;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        habits,
        habitLogs,
        loading,
        error,
        refresh: fetchHabits,
        refreshLogs: fetchLogs,
        addHabit,
        updateHabit,
        deleteHabit,
        logHabit,
    };
}
