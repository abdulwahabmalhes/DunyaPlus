import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface WeightRecord {
    id: string;
    date: string;
    weight: number;
    unit: string;
    createdAt: string;
}

export interface Meal {
    id: string;
    date: string;
    type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    description: string;
    calories?: number;
    createdAt: string;
}

export interface WaterLog {
    id?: string;
    date: string;
    amount: number;
}

export function useHealth(date?: string) {
    const { data: session } = useSession();
    const [weights, setWeights] = useState<WeightRecord[]>([]);
    const [meals, setMeals] = useState<Meal[]>([]);
    const [waterLog, setWaterLog] = useState<WaterLog | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchWeights = useCallback(async () => {
        try {
            const res = await fetch('/api/health/weight');
            const data = await res.json();
            if (data.weights) setWeights(data.weights);
        } catch (err) {
            console.error('Failed to fetch weights:', err);
        }
    }, []);

    const fetchMeals = useCallback(async (targetDate?: string) => {
        try {
            const url = targetDate ? `/api/health/meals?date=${targetDate}` : '/api/health/meals';
            const res = await fetch(url);
            const data = await res.json();
            if (data.meals) setMeals(data.meals);
        } catch (err) {
            console.error('Failed to fetch meals:', err);
        }
    }, []);

    const fetchWater = useCallback(async (targetDate: string) => {
        try {
            const res = await fetch(`/api/health/water?date=${targetDate}`);
            const data = await res.json();
            if (data.log) setWaterLog(data.log);
        } catch (err) {
            console.error('Failed to fetch water log:', err);
        }
    }, []);

    useEffect(() => {
        if (session) {
            setLoading(true);
            Promise.all([
                fetchWeights(),
                date ? fetchMeals(date) : Promise.resolve(),
                date ? fetchWater(date) : Promise.resolve()
            ]).finally(() => setLoading(false));
        }
    }, [session, date, fetchWeights, fetchMeals, fetchWater]);

    const addWeight = async (weightData: { weight: number, date: string, unit?: string }) => {
        const res = await fetch('/api/health/weight', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(weightData),
        });
        const data = await res.json();
        if (res.ok) fetchWeights();
        return data;
    };

    const deleteWeight = async (id: string) => {
        await fetch(`/api/health/weight/${id}`, { method: 'DELETE' });
        fetchWeights();
    };

    const addMeal = async (mealData: { type: string, description: string, date: string, calories?: number }) => {
        const res = await fetch('/api/health/meals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mealData),
        });
        const data = await res.json();
        if (res.ok && date === mealData.date) fetchMeals(date);
        return data;
    };

    const deleteMeal = async (id: string) => {
        await fetch(`/api/health/meals/${id}`, { method: 'DELETE' });
        if (date) fetchMeals(date);
    };

    const updateWater = async (updateData: { date: string, amount: number }) => {
        const res = await fetch('/api/health/water', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData),
        });
        const data = await res.json();
        if (res.ok && date === updateData.date) setWaterLog(data.log);
        return data;
    };

    return {
        weights,
        meals,
        waterLog,
        loading,
        addWeight,
        deleteWeight,
        addMeal,
        deleteMeal,
        updateWater,
        refresh: () => {
            fetchWeights();
            if (date) {
                fetchMeals(date);
                fetchWater(date);
            }
        }
    };
}
