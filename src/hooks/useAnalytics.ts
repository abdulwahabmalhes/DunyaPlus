import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface AnalyticsData {
    activityMap: Record<string, number>;
    insights: string[];
    averageMood: string;
    productivityScore: number;
}

export function useAnalytics() {
    const { data: session } = useSession();
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAnalytics = useCallback(async () => {
        if (!session) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/dashboard/analytics');
            if (!res.ok) throw new Error('Failed to fetch analytics');
            const jsonData = await res.json();
            setData(jsonData);
            setError(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    return {
        data,
        loading,
        error,
        refresh: fetchAnalytics
    };
}
