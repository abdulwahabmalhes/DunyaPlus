"use client";

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAuth } from "@/context/AuthContext";

export interface UserSettings {
    id: string;
    userName?: string;
    primaryColor?: string;
    sectionVisibility?: any;
    sectionLabels?: any;
    currency?: string; // Added
    healthGoals?: {
        startWeight: number;
        targetWeight: number;
    };
    culturalGoals?: {
        booksTarget: number;
        podcastsTarget: number;
        youtubeTarget: number;
        languageGoal: string;
    };
    createdAt: string;
    updatedAt: string;
}

interface SettingsContextType {
    settings: UserSettings | null;
    userName: string;
    primaryColor: string;
    hiddenSections: string[];
    getLabel: (key: string, defaultLabel: string) => string;
    isSectionVisible: (key: string) => boolean;
    isLoading: boolean;
    updateSettings: (updates: Partial<UserSettings>) => Promise<any>;
    refreshSettings: () => Promise<void>; // Corrected name
    healthGoals?: { startWeight: number, targetWeight: number } | null; // Added
    culturalGoals?: { booksTarget: number, podcastsTarget: number, youtubeTarget: number, languageGoal: string } | null; // Added
    currency: string; // Added
    updateSectionVisibility: (key: string, visible: boolean) => Promise<void>; // Added
    updateSectionLabel: (key: string, label: string) => Promise<void>; // Added
}

const defaultSettings: SettingsContextType = {
    settings: null,
    userName: "",
    primaryColor: "#22c55e",
    hiddenSections: [],
    healthGoals: null,
    culturalGoals: null,
    currency: "AED",
    getLabel: (_, defaultLabel) => defaultLabel,
    isSectionVisible: () => true,
    isLoading: true,
    updateSettings: async () => { },
    refreshSettings: async () => { },
    updateSectionVisibility: async () => { },
    updateSectionLabel: async () => { }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const { data: session } = useSession(); // Keep useSession for now, but the instruction implies useAuth
    const { user } = useAuth(); // Assuming useAuth is from here
    const [settings, setSettings] = useState<UserSettings | null>(null);
    const [currency, setCurrency] = useState("AED"); // Default fallback
    const [profileName, setProfileName] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    const fetchSettings = useCallback(async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }
        try {
            // Fetch User Profile for Currency and Real Name
            const userRes = await fetch('/api/user/profile');
            if (userRes.ok) {
                const userData = await userRes.json();
                if (userData.currency) setCurrency(userData.currency);
                if (userData.name) setProfileName(userData.name);
            }

            // Fetch Settings (UI preferences, colors, custom labels)
            const res = await fetch('/api/settings');
            const data = await res.json();
            if (data.settings) setSettings(data.settings);
        } catch (err) {
            console.error('Failed to fetch settings:', err);
        } finally {
            setIsLoading(false);
        }
    }, [user]); // Changed dependency from session to user

    useEffect(() => {
        setMounted(true);
        if (session) {
            fetchSettings();
        } else {
            setIsLoading(false);
        }
    }, [session, fetchSettings]);

    // Apply color to CSS when settings change
    useEffect(() => {
        if (mounted && settings?.primaryColor) {
            document.documentElement.style.setProperty('--primary', settings.primaryColor);
            document.documentElement.style.setProperty('--accent', settings.primaryColor);
            document.documentElement.style.setProperty('--ring', settings.primaryColor);
        }
    }, [settings?.primaryColor, mounted]);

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

    const getLabel = (key: string, defaultLabel: string): string => {
        const labels = settings?.sectionLabels as any;
        if (!labels) return defaultLabel;
        return labels[key] || defaultLabel;
    };

    const visibility = settings?.sectionVisibility as any;
    const isSectionVisible = (key: string): boolean => {
        if (!visibility) return true;
        return visibility[key] !== false;
    };

    const updateSectionVisibility = async (key: string, visible: boolean) => {
        const currentVisibility = settings?.sectionVisibility || {};
        const newVisibility = { ...currentVisibility, [key]: visible };
        await updateSettings({ sectionVisibility: newVisibility });
    };

    const updateSectionLabel = async (key: string, label: string) => {
        const currentLabels = settings?.sectionLabels || {};
        const newLabels = { ...currentLabels, [key]: label };
        await updateSettings({ sectionLabels: newLabels });
    };

    const value: SettingsContextType = {
        settings,
        userName: (settings?.userName && settings.userName !== "المستخدم")
            ? settings.userName
            : (profileName || user?.name || "المستخدم"),
        primaryColor: settings?.primaryColor || "#22c55e",
        hiddenSections: [],
        getLabel,
        isSectionVisible,
        isLoading,
        updateSettings,
        refreshSettings: fetchSettings,
        healthGoals: settings?.healthGoals,
        culturalGoals: settings?.culturalGoals,
        currency,
        updateSectionVisibility,
        updateSectionLabel,
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error("useSettings must be used within a SettingsProvider");
    }
    return context;
}
