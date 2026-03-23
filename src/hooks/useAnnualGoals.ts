import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface GoalCategory {
    id: string;
    name: string;
    color: string;
}

export interface AnnualGoal {
    id: string;
    text: string;
    categoryId: string;
    isCompleted: boolean;
    position: number;
    year: number;
    targetAmount?: number;
    deadline?: string;
    description?: string;
}

export function useAnnualGoals() {
    const { data: session } = useSession();
    const [goals, setGoals] = useState<AnnualGoal[]>([]);
    const [categories, setCategories] = useState<GoalCategory[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAll = useCallback(async () => {
        if (!session) return;
        try {
            const [goalsRes, catsRes] = await Promise.all([
                fetch('/api/goals/annual'),
                fetch('/api/goals/categories')
            ]);

            const goalsData = await goalsRes.json();
            const catsData = await catsRes.json();

            if (goalsData.goals) setGoals(goalsData.goals);
            if (catsData.categories) setCategories(catsData.categories);
        } catch (err) {
            console.error('Failed to fetch goals/categories:', err);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const addGoal = async (goal: Partial<AnnualGoal>) => {
        const res = await fetch('/api/goals/annual', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(goal),
        });
        const data = await res.json();
        if (res.ok) setGoals(prev => [...prev, data.goal]);
        return data;
    };

    const updateGoal = async (id: string, updates: Partial<AnnualGoal>) => {
        const res = await fetch(`/api/goals/annual?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (res.ok) setGoals(prev => prev.map(g => g.id === id ? data.goal : g));
        return data;
    };

    const deleteGoal = async (id: string) => {
        const res = await fetch(`/api/goals/annual?id=${id}`, {
            method: 'DELETE',
        });
        if (res.ok) setGoals(prev => prev.filter(g => g.id !== id));
        return res.ok;
    };

    return {
        goals,
        categories,
        loading,
        addGoal,
        updateGoal,
        deleteGoal,
        refresh: fetchAll
    };
}
