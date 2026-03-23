import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface SocialGoal {
    id: string;
    platform: string;
    metric: string;
    currentValue: number;
    targetValue: number;
    deadline?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface ContentPiece {
    id: string;
    platform: string;
    type: string;
    title: string;
    status: 'planned' | 'in-progress' | 'published';
    date: string;
    url?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export function useSocial() {
    const { data: session } = useSession();
    const [goals, setGoals] = useState<SocialGoal[]>([]);
    const [content, setContent] = useState<ContentPiece[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchGoals = useCallback(async () => {
        if (!session) return;

        try {
            const res = await fetch('/api/social/goals');
            if (!res.ok) throw new Error('Failed to fetch goals');
            const data = await res.json();
            setGoals(data.goals || []);
        } catch (err: any) {
            setError(err.message);
        }
    }, [session]);

    const fetchContent = useCallback(async () => {
        if (!session) {
            setContent([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/social/content');
            if (!res.ok) throw new Error('Failed to fetch content');
            const data = await res.json();
            setContent(data.content || []);
            setError(null);
        } catch (err: any) {
            setError(err.message);
            setContent([]);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchGoals();
        fetchContent();
    }, [fetchGoals, fetchContent]);

    const addGoal = async (goalData: Omit<SocialGoal, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/social/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goalData),
            });
            if (!res.ok) throw new Error('Failed to add goal');
            const data = await res.json();
            setGoals(prev => [...prev, data.goal]);
            return data.goal;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const addContent = async (contentData: Omit<ContentPiece, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/social/content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contentData),
            });
            if (!res.ok) throw new Error('Failed to add content');
            const data = await res.json();
            setContent(prev => [...prev, data.content]);
            return data.content;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateContent = async (id: string, updates: Partial<ContentPiece>) => {
        try {
            const res = await fetch(`/api/social/content/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!res.ok) throw new Error('Failed to update content');
            const data = await res.json();
            setContent(prev => prev.map(c => c.id === id ? data.content : c));
            return data.content;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteContent = async (id: string) => {
        try {
            const res = await fetch(`/api/social/content/${id}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Failed to delete content');
            setContent(prev => prev.filter(c => c.id !== id));
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        goals,
        content,
        loading,
        error,
        refreshGoals: fetchGoals,
        refreshContent: fetchContent,
        addGoal,
        addContent,
        updateContent,
        deleteContent,
    };
}
