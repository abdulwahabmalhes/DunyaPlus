"use client";

import { useEffect, useState } from "react";
import { differenceInDays, endOfYear, startOfYear } from "date-fns";
import { Hourglass } from "lucide-react";

export function TimeRemainingWidget() {
    const [progress, setProgress] = useState(0);
    const [daysLeft, setDaysLeft] = useState(0);

    useEffect(() => {
        const now = new Date();
        const start = startOfYear(now);
        const end = endOfYear(now);
        const totalDays = differenceInDays(end, start) + 1;
        const passedDays = differenceInDays(now, start);

        const percent = (passedDays / totalDays) * 100;
        setDaysLeft(totalDays - passedDays);
        setProgress(percent);
    }, []);

    return (
        <div className="bg-card border border-border p-6 rounded-2xl relative overflow-hidden group">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full filter blur-3xl group-hover:bg-primary/10 transition-colors" />

            <div className="flex justify-between items-center mb-4 relative z-10">
                <h3 className="font-bold flex items-center gap-2">
                    <Hourglass size={20} className="text-primary animate-pulse" />
                    رحلة 2026
                </h3>
                <span className="text-sm font-mono text-muted-foreground">
                    باقي {daysLeft} يوم
                </span>
            </div>

            <div className="relative h-4 bg-secondary rounded-full overflow-hidden border border-border/50 z-10">
                <div
                    className="absolute top-0 right-0 h-full bg-gradient-to-l from-primary to-blue-600 transition-all duration-1000 ease-out flex items-center justify-end px-2"
                    style={{ width: `${progress}%` }}
                >
                    {progress > 10 && (
                        <div className="h-full w-[2px] bg-white/50 animate-[shimmer_2s_infinite]" />
                    )}
                </div>
            </div>

            <div className="flex justify-between mt-2 text-xs text-muted-foreground font-mono relative z-10">
                <span>البداية</span>
                <span>{progress.toFixed(1)}% انقضى</span>
                <span>النهاية</span>
            </div>
        </div>
    );
}
