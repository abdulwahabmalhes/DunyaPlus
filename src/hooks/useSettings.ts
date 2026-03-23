import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface UserSettings {
    id: string;
    userId: string;
    userName?: string;
    sectionVisibility?: any;
    sectionLabels?: any;
    healthGoals?: {
        startWeight: number;
        targetWeight: number;
    };
    ramadanStartDate?: string;
    ramadanModeEnabled?: boolean;
    createdAt: string;
    updatedAt: string;
}

export function useSettings() {
    const { data: session } = useSession();
    const [settings, setSettings] = useState<UserSettings | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchSettings = useCallback(async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (data.settings) setSettings(data.settings);
        } catch (err) {
            console.error('Failed to fetch settings:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (session) {
            fetchSettings();
        }
    }, [session, fetchSettings]);

    const updateSettings = async (updates: Partial<UserSettings>) => {
        const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (res.ok) setSettings(data.settings);
        return data;
    };

    return {
        settings,
        loading,
        updateSettings,
        refresh: fetchSettings
    };
}
