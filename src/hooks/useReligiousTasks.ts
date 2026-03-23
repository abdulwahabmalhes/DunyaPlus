import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface ReligiousTask {
    id: string;
    title: string;
    type: 'quran' | 'adhkar' | 'other';
    isDaily: boolean;
    createdAt: string;
}

export function useReligiousTasks() {
    const { data: session } = useSession();
    const [tasks, setTasks] = useState<ReligiousTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTasks = useCallback(async () => {
        if (!session) return;
        try {
            setLoading(true);
            const res = await fetch('/api/religious-tasks');
            if (res.ok) {
                const data = await res.json();
                setTasks(data.tasks || []);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const addTask = async (taskData: Partial<ReligiousTask>) => {
        try {
            const res = await fetch('/api/religious-tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData),
            });
            if (res.ok) {
                const data = await res.json();
                setTasks(prev => [data.task, ...prev]);
                return data.task;
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteTask = async (id: string) => {
        try {
            const res = await fetch(`/api/religious-tasks/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setTasks(prev => prev.filter(t => t.id !== id));
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        tasks,
        loading,
        error,
        refresh: fetchTasks,
        addTask,
        deleteTask,
    };
}
