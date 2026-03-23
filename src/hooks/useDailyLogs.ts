import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface DailyLog {
    id: string;
    date: string;
    achievements?: string;
    notes?: string;
    moodRating?: number;
    waterIntake?: number;
    createdAt: Date;
    updatedAt: Date;
}

export function useDailyLogs() {
    const { data: session } = useSession();
    const [logs, setLogs] = useState<DailyLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchLogs = useCallback(async () => {
        if (!session) {
            setLogs([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/daily-logs');
            if (!res.ok) throw new Error('Failed to fetch daily logs');
            const data = await res.json();
            setLogs(data.logs || []);
            setError(null);
        } catch (err: any) {
            setError(err.message);
            setLogs([]);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const getLogForDate = async (date: string): Promise<DailyLog | null> => {
        try {
            const res = await fetch(`/api/daily-logs/${date}`);
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Failed to fetch daily log');
            const data = await res.json();
            return data.log;
        } catch (err: any) {
            setError(err.message);
            return null;
        }
    };

    const createOrUpdateLog = async (logData: Omit<DailyLog, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/daily-logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logData),
            });
            if (!res.ok) throw new Error('Failed to save daily log');
            const data = await res.json();

            setLogs(prev => {
                const existing = prev.find(l => l.date === logData.date);
                if (existing) {
                    return prev.map(l => l.date === logData.date ? data.log : l);
                }
                return [...prev, data.log];
            });

            return data.log;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateLog = async (date: string, updates: Partial<Omit<DailyLog, 'id' | 'date' | 'createdAt' | 'updatedAt'>>) => {
        try {
            const res = await fetch(`/api/daily-logs/${date}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!res.ok) throw new Error('Failed to update daily log');
            const data = await res.json();

            setLogs(prev => {
                const existing = prev.find(l => l.date === date);
                if (existing) {
                    return prev.map(l => l.date === date ? data.log : l);
                }
                return [...prev, data.log];
            });

            return data.log;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        logs,
        loading,
        error,
        refresh: fetchLogs,
        getLogForDate,
        createOrUpdateLog,
        updateLog,
    };
}
