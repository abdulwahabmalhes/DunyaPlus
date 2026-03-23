import { useState, useEffect, useCallback } from 'react';

export interface Task {
    id: string;
    title: string;
    description?: string;
    date: string;
    priority: 'low' | 'medium' | 'high';
    completed: boolean;
    category?: string;
    createdAt: string;
    updatedAt: string;
}

interface UseTasksReturn {
    tasks: Task[];
    loading: boolean;
    error: string | null;
    addTask: (data: Partial<Task>) => Promise<Task | null>;
    updateTask: (id: string, data: Partial<Task>) => Promise<Task | null>;
    deleteTask: (id: string) => Promise<boolean>;
    refreshTasks: () => Promise<void>;
}

export function useTasks(date?: string): UseTasksReturn {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const url = date ? `/api/tasks?date=${date}` : '/api/tasks';
            const res = await fetch(url);

            if (!res.ok) {
                throw new Error('فشل في جلب المهام');
            }

            const data = await res.json();
            setTasks(data.tasks || []);
        } catch (err: any) {
            setError(err.message);
            console.error('Error fetching tasks:', err);
        } finally {
            setLoading(false);
        }
    }, [date]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const addTask = async (data: Partial<Task>): Promise<Task | null> => {
        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || 'فشل في إضافة المهمة');
            }

            const result = await res.json();
            setTasks((prev) => [...prev, result.task]);
            return result.task;
        } catch (err: any) {
            setError(err.message);
            console.error('Error adding task:', err);
            return null;
        }
    };

    const updateTask = async (id: string, data: Partial<Task>): Promise<Task | null> => {
        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || 'فشل في تحديث المهمة');
            }

            const result = await res.json();
            setTasks((prev) =>
                prev.map((task) => (task.id === id ? result.task : task))
            );
            return result.task;
        } catch (err: any) {
            setError(err.message);
            console.error('Error updating task:', err);
            return null;
        }
    };

    const deleteTask = async (id: string): Promise<boolean> => {
        try {
            const res = await fetch(`/api/tasks/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || 'فشل في حذف المهمة');
            }

            setTasks((prev) => prev.filter((task) => task.id !== id));
            return true;
        } catch (err: any) {
            setError(err.message);
            console.error('Error deleting task:', err);
            return false;
        }
    };

    const refreshTasks = async () => {
        await fetchTasks();
    };

    return {
        tasks,
        loading,
        error,
        addTask,
        updateTask,
        deleteTask,
        refreshTasks,
    };
}
