"use client";

import { useState } from "react";
import { useSocial } from "@/hooks";
import { cn } from "@/lib/utils";
import { Youtube, Instagram, Linkedin, Send, Facebook, Palette, Settings2 } from "lucide-react";
import { motion } from "framer-motion";

// TikTok icon (custom since lucide doesn't have it)
const TikTokIcon = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
);

export type Platform = 'youtube' | 'instagram' | 'linkedin' | 'telegram' | 'tiktok' | 'facebook' | 'behance' | 'articles';

interface PlatformTrackerProps {
    platform: Platform;
    goal: number; // Default goal
}

const platformConfig: Record<Platform, { icon: React.ComponentType<{ size?: number }>, color: string, label: string, gradient: string }> = {
    youtube: { icon: Youtube, color: "text-red-500", label: "YouTube", gradient: "from-red-600 to-red-400" },
    instagram: { icon: Instagram, color: "text-pink-500", label: "Instagram", gradient: "from-purple-500 to-pink-500" },
    linkedin: { icon: Linkedin, color: "text-blue-600", label: "LinkedIn", gradient: "from-blue-600 to-blue-400" },
    telegram: { icon: Send, color: "text-blue-400", label: "Telegram", gradient: "from-blue-400 to-cyan-400" },
    tiktok: { icon: TikTokIcon, color: "text-foreground", label: "TikTok", gradient: "from-pink-500 via-red-500 to-cyan-500" },
    facebook: { icon: Facebook, color: "text-blue-500", label: "Facebook", gradient: "from-blue-600 to-blue-500" },
    behance: { icon: Palette, color: "text-indigo-500", label: "Behance", gradient: "from-blue-500 to-indigo-500" },
    articles: { icon: Palette, color: "text-orange-500", label: "مقالات", gradient: "from-orange-500 to-amber-400" },
};

export function PlatformTracker({ platform, goal: defaultGoal }: PlatformTrackerProps) {
    const config = platformConfig[platform];
    const Icon = config.icon;
    const [isHovered, setIsHovered] = useState(false);

    const { goals, content, addGoal } = useSocial();

    const goalData = goals.find(g => g.platform.toLowerCase() === platform.toLowerCase());
    const goal = goalData ? Number(goalData.targetValue) : defaultGoal;
    const count = content.filter(c => c.platform.toLowerCase() === platform.toLowerCase() && c.status === 'published').length;

    const progress = Math.min((count / goal) * 100, 100);

    const handleUpdateGoal = async () => {
        const newGoal = prompt(`حدد هدف عدد المنشورات لـ ${config.label}:`, goal.toString());
        if (newGoal && !isNaN(Number(newGoal))) {
            await addGoal({
                platform,
                targetValue: Number(newGoal),
                metric: 'posts',
                currentValue: count
            });
        }
    };

    return (
        <div
            className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between shadow-sm hover:border-primary/50 transition-all group relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                onClick={handleUpdateGoal}
                className={cn(
                    "absolute top-3 left-3 p-1.5 rounded-lg bg-secondary text-muted-foreground hover:text-primary hover:bg-secondary/80 transition-all",
                    isHovered ? "opacity-100" : "opacity-0"
                )}
                title="تعديل الهدف"
            >
                <Settings2 size={14} />
            </button>

            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-lg bg-secondary group-hover:bg-secondary/80 transition-colors", config.color)}>
                        <Icon size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">{config.label}</h3>
                        <p className="text-xs text-muted-foreground">{count} / {goal} منشور</p>
                    </div>
                </div>
                <div className="font-bold text-xl">{Math.round(progress)}%</div>
            </div>

            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <motion.div
                    className={cn("h-full rounded-full bg-gradient-to-r", config.gradient)}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
}
