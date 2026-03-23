import { useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';

// Types
export interface RamadanDailyLog {
    id: string;
    ramadanDay: number;
    date: string;
    taraweeh: boolean;
    taraweehRakaat: number;
    qiyam: boolean;
    quranPages: number;
    morningAzkar: boolean;
    eveningAzkar: boolean;
    preFtarDua: boolean;
    tasbihCount: number;
    suhoorMeal: string | null;
    iftarMeal: string | null;
    waterCups: number;
    notes: string | null;
}

export interface RamadanGoal {
    id: string;
    title: string;
    type: 'quran' | 'worship' | 'charity' | 'personal';
    targetValue: number;
    currentValue: number;
    unit: string | null;
    isCompleted: boolean;
}

export interface RamadanSadaqa {
    id: string;
    amount: number;
    currency: string;
    description: string | null;
    type: 'sadaqa' | 'zakat_fitr' | 'fidya';
    date: string;
}

export interface RamadanStats {
    totalScore: number;
    totalPages: number;
    totalTaraweeh: number;
    totalQiyam: number;
    totalSadaqa: number;
    daysLogged: number;
    completedGoals: number;
    totalGoals: number;
}

export function useRamadan() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [dailyLogs, setDailyLogs] = useState<RamadanDailyLog[]>([]);
    const [goals, setGoals] = useState<RamadanGoal[]>([]);
    const [sadaqas, setSadaqas] = useState<RamadanSadaqa[]>([]);
    const [stats, setStats] = useState<RamadanStats | null>(null);

    // Fetch all initial data
    const refreshAll = useCallback(async () => {
        if (!session) return;
        setLoading(true);
        try {
            const [logsRes, goalsRes, sadaqasRes, statsRes] = await Promise.all([
                fetch('/api/ramadan/daily-log'),
                fetch('/api/ramadan/goals'),
                fetch('/api/ramadan/sadaqa'),
                fetch('/api/ramadan/stats')
            ]);

            const logsData = await logsRes.json();
            const goalsData = await goalsRes.json();
            const sadaqasData = await sadaqasRes.json();
            const statsData = await statsRes.json();

            setDailyLogs(logsData.logs || []);
            setGoals(goalsData.goals || []);
            setSadaqas(sadaqasData.sadaqas || []);
            setStats(statsData.stats || null);
        } catch (error) {
            console.error("Failed to fetch Ramadan data:", error);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        refreshAll();
    }, [refreshAll]);

    // Helpers
    const getRamadanDay = useCallback((date: Date, ramadanStartDate?: string) => {
        // Approximate start: Feb 17, 2026 if not provided
        const start = ramadanStartDate ? new Date(ramadanStartDate) : new Date('2026-02-17');

        // Reset hours for accurate day difference
        const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const d2 = new Date(start.getFullYear(), start.getMonth(), start.getDate());

        const diffTime = d1.getTime() - d2.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (d1 < d2) return 0;
        return diffDays + 1;
    }, []);

    // CRUD Operations

    const updateDailyLog = async (ramadanDay: number, date: string, data: Partial<RamadanDailyLog>) => {
        // Optimistic update
        setDailyLogs(prev => {
            const index = prev.findIndex(l => l.ramadanDay === ramadanDay);
            if (index > -1) {
                const newLogs = [...prev];
                newLogs[index] = { ...newLogs[index], ...data };
                return newLogs;
            }
            return prev; // creating new log handling is complex optimistically, wait for server
        });

        try {
            const res = await fetch('/api/ramadan/daily-log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ramadanDay, date, ...data }),
            });
            const json = await res.json();

            if (res.ok) {
                setDailyLogs(prev => {
                    const index = prev.findIndex(l => l.ramadanDay === ramadanDay);
                    if (index > -1) {
                        const newLogs = [...prev];
                        newLogs[index] = json.log;
                        return newLogs;
                    }
                    return [...prev, json.log];
                });
                // Background refresh stats
                const statsRes = await fetch('/api/ramadan/stats');
                const statsJson = await statsRes.json();
                if (statsJson.stats) setStats(statsJson.stats);
            }
        } catch (error) {
            console.error("Failed to update daily log:", error);
            refreshAll(); // Revert on error
        }
    };

    const addGoal = async (goal: Omit<RamadanGoal, 'id' | 'currentValue' | 'isCompleted'>) => {
        const res = await fetch('/api/ramadan/goals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(goal),
        });
        const data = await res.json();
        if (res.ok) {
            setGoals(prev => [data.goal, ...prev]);
            return data.goal;
        }
    };

    const updateGoal = async (id: string, updates: Partial<RamadanGoal>) => {
        setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));

        await fetch('/api/ramadan/goals', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...updates }),
        });
    };

    const deleteGoal = async (id: string) => {
        setGoals(prev => prev.filter(g => g.id !== id));
        await fetch(`/api/ramadan/goals?id=${id}`, { method: 'DELETE' });
    };

    const addSadaqa = async (sadaqa: Omit<RamadanSadaqa, 'id'>) => {
        const res = await fetch('/api/ramadan/sadaqa', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sadaqa),
        });
        const data = await res.json();
        if (res.ok) {
            setSadaqas(prev => [data.sadaqa, ...prev]);
            // Refresh stats to update total Sadaqa
            const statsRes = await fetch('/api/ramadan/stats');
            const statsJson = await statsRes.json();
            if (statsJson.stats) setStats(statsJson.stats);
        }
    };

    const deleteSadaqa = async (id: string) => {
        setSadaqas(prev => prev.filter(s => s.id !== id));
        await fetch(`/api/ramadan/sadaqa?id=${id}`, { method: 'DELETE' });
        // Refresh stats
        const statsRes = await fetch('/api/ramadan/stats');
        const statsJson = await statsRes.json();
        if (statsJson.stats) setStats(statsJson.stats);
    };

    return {
        dailyLogs,
        goals,
        sadaqas,
        stats,
        loading,
        refreshAll,
        updateDailyLog,
        addGoal,
        updateGoal,
        deleteGoal,
        addSadaqa,
        deleteSadaqa,
        getRamadanDay
    };
}
