import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface PrayerLog {
    id: string;
    date: string;
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
    sunnah: boolean;
    fasting: boolean;
    quranPages: number;
    dhikr: boolean;
    customTasks: string[];
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export function usePrayer() {
    const { data: session } = useSession();
    const [logs, setLogs] = useState<PrayerLog[]>([]);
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
            const res = await fetch('/api/prayer');
            if (!res.ok) throw new Error('Failed to fetch prayer logs');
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

    const getLogForDate = async (date: string): Promise<PrayerLog | null> => {
        try {
            const res = await fetch(`/api/prayer/${date}`);
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Failed to fetch prayer log');
            const data = await res.json();
            return data.log;
        } catch (err: any) {
            setError(err.message);
            return null;
        }
    };

    const updateLog = async (date: string, prayerData: Partial<Omit<PrayerLog, 'id' | 'date' | 'createdAt' | 'updatedAt'>>) => {
        try {
            const res = await fetch(`/api/prayer/${date}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(prayerData),
            });
            if (!res.ok) throw new Error('Failed to update prayer log');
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

    const createOrUpdateLog = async (logData: Omit<PrayerLog, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/prayer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logData),
            });
            if (!res.ok) throw new Error('Failed to save prayer log');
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

    return {
        logs,
        loading,
        error,
        refresh: fetchLogs,
        getLogForDate,
        updateLog,
        createOrUpdateLog,
    };
}
