import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface EducationRecord {
    id: string;
    courseTitle: string;
    platform: string;
    progress: number;
    totalHours?: number;
    completedHours?: number;
    status: 'not-started' | 'in-progress' | 'completed';
    certificateUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

export function useEducation() {
    const { data: session } = useSession();
    const [records, setRecords] = useState<EducationRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecords = useCallback(async () => {
        if (!session) {
            setRecords([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/education');

            if (!res.ok) throw new Error('Failed to fetch education records');

            const data = await res.json();
            setRecords(data.records || []);
            setError(null);
        } catch (err: any) {
            setError(err.message);
            setRecords([]);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    const addRecord = async (recordData: Omit<EducationRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(recordData),
            });

            if (!res.ok) throw new Error('Failed to add education record');

            const data = await res.json();
            setRecords(prev => [...prev, data.record]);
            return data.record;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateRecord = async (id: string, updates: Partial<EducationRecord>) => {
        try {
            const res = await fetch(`/api/education/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!res.ok) throw new Error('Failed to update education record');

            const data = await res.json();
            setRecords(prev => prev.map(r => r.id === id ? data.record : r));
            return data.record;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteRecord = async (id: string) => {
        try {
            const res = await fetch(`/api/education/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete education record');

            setRecords(prev => prev.filter(r => r.id !== id));
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        records,
        loading,
        error,
        refresh: fetchRecords,
        addRecord,
        updateRecord,
        deleteRecord,
    };
}
