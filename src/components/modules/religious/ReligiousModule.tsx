"use client";

import { useState, useEffect } from "react";
import { DailyWorshipTracker } from "./DailyWorshipTracker";
import { DailyReligiousTasks } from "./DailyReligiousTasks";
import { QuranManager } from "./QuranManager";

export default function ReligiousModule() {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null;

    return (
        <div className="space-y-12 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="border-b border-border pb-6">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                    <span className="text-primary">الدين</span> والانضباط
                </h1>
                <p className="text-muted-foreground text-lg">
                    الاستمرار هو مفتاح النمو الروحي.
                </p>
            </div>

            {/* Daily Prayers Section */}
            <DailyWorshipTracker />

            {/* Custom Daily Routine (Tasks) */}
            <DailyReligiousTasks />

            {/* Quran Tracker */}
            <QuranManager />
        </div>
    );
}
