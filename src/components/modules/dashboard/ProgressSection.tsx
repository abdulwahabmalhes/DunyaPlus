"use client";

import { differenceInDays, endOfYear, startOfYear } from "date-fns";
import { ProgressRing } from "./ProgressRing";
import { useState, useEffect } from "react";

export function ProgressSection() {
    // State to hold values calculated on the client
    const [progressData, setProgressData] = useState<{
        yearProgress: number;
        daysLeft2026: number;
    } | null>(null);

    useEffect(() => {
        const today = new Date();

        // 1. Year Progress (Current Year)
        const start = startOfYear(today);
        const end = endOfYear(today);
        const totalDaysYear = differenceInDays(end, start);
        const daysPassedYear = differenceInDays(today, start);
        const yearProgress = (daysPassedYear / totalDaysYear) * 100;

        // 3. 2026 Deadline (End of 2026)
        const endOf2026 = new Date('2026-12-31');
        const daysLeft = differenceInDays(endOf2026, today);

        setProgressData({ yearProgress, daysLeft2026: daysLeft });
    }, []);

    // Initial render (SSR/hydration) shows a safe fallback or skeleton to avoid mismatch
    if (!progressData) return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" dir="rtl">
            <div className="bg-card border border-border p-6 rounded-xl h-32 animate-pulse" />
            <div className="bg-card border border-border p-6 rounded-xl h-32 animate-pulse" />
        </div>
    );

    const { yearProgress, daysLeft2026 } = progressData;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" dir="rtl">
            {/* Year Progress */}
            <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-6">
                <div className="w-24 h-24 shrink-0">
                    <ProgressRing progress={yearProgress} size={100} />
                </div>
                <div>
                    <h3 className="text-lg font-bold">تقدم عام 2026</h3>
                    <p className="text-muted-foreground text-sm">
                        مضى {Math.round(yearProgress)}% من السنة.
                    </p>
                </div>
            </div>

            {/* Wedding/Future Goal Progress - using 2026 countdown as placeholder */}
            <div className="bg-card border border-border p-6 rounded-xl flex items-center gap-6">
                <div className="w-24 h-24 shrink-0">
                    <ProgressRing progress={Math.max(0, (730 - daysLeft2026) / 7.3)} size={100} progressColor="rgb(59, 130, 246)" />
                </div>
                <div>
                    <h3 className="text-lg font-bold">العد التنازلي 2026</h3>
                    <p className="text-muted-foreground text-sm">
                        بقي {daysLeft2026} يوم.
                    </p>
                </div>
            </div>
        </div>
    );
}

