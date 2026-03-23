import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface QuranProgress {
    id: string;
    surahNumber: number;
    surahNameAr: string;
    surahNameEn: string;
    totalVerses: number;
    memorizedVerses: number;
    status: 'memorizing' | 'completed';
    lastRevisionDate?: string;
}

export function useQuran() {
    const { data: session } = useSession();
    const [progress, setProgress] = useState<QuranProgress[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProgress = useCallback(async () => {
        if (!session) return;
        try {
            setLoading(true);
            const res = await fetch('/api/quran');
            if (res.ok) {
                const data = await res.json();
                setProgress(data.progress || []);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    const addSurah = async (surahData: Partial<QuranProgress>) => {
        try {
            const res = await fetch('/api/quran', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(surahData),
            });
            const data = await res.json();
            if (res.ok) {
                setProgress(prev => {
                    const newProgress = [data.progress, ...prev];
                    return newProgress.sort((a, b) => a.surahNumber - b.surahNumber);
                });
                return data.progress;
            } else {
                throw new Error(data.error || 'فشل إضافة السورة');
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateSurahProgress = async (id: string, updates: Partial<QuranProgress>) => {
        try {
            const res = await fetch(`/api/quran/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (res.ok) {
                const data = await res.json();
                setProgress(prev => prev.map(p => p.id === id ? data.progress : p));
                return data.progress;
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteSurah = async (id: string) => {
        try {
            const res = await fetch(`/api/quran/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setProgress(prev => prev.filter(p => p.id !== id));
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteAll = async () => {
        if (!confirm('هل أنت متأكد من مسح كافة بيانات التقدم؟')) return;
        try {
            const res = await fetch('/api/quran', { method: 'DELETE' });
            if (res.ok) {
                setProgress([]);
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    return {
        progress,
        loading,
        error,
        refresh: fetchProgress,
        addSurah,
        updateSurahProgress,
        deleteSurah,
        deleteAll
    };
}
