"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db, type Book as BookType } from "@/lib/db";
import { useSettings } from "@/context/SettingsContext";
import { WeightChart } from "@/components/modules/health/WeightChart"; // Reusing chart if possible, or simpler one
import { Book, Scale } from "lucide-react";

export function HealthCulturalSummary() {
    const books = useLiveQuery(() => db.books.toArray()) || [];
    const readBooks = books.filter((b: any) => b.status === "completed").length;
    const readingBooks = books.filter((b: any) => b.status === "reading").length;

    // Weight Data - simplified fetch
    const weights = useLiveQuery(() => db.weight.orderBy('date').limit(7).toArray()) || [];
    // We actually need a simplified chart or just the last weight entry compared to start

    const { settings } = useSettings();
    const healthGoals = settings?.healthGoals as any;
    const startWeight = healthGoals?.startWeight || 0;
    const targetWeight = healthGoals?.targetWeight || 0;

    const currentWeight = weights.length > 0 ? weights[weights.length - 1].weight : startWeight;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            {/* Health */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold flex items-center gap-2">
                        <Scale className="text-primary" size={20} /> الصحة والوزن
                    </h4>
                    <span className="text-2xl font-black font-mono">{currentWeight} <span className="text-sm font-sans text-muted-foreground">kg</span></span>
                </div>

                <div className="space-y-4">
                    {/* Progress Bar */}
                    <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>البداية: {startWeight}</span>
                            <span>الهدف: {targetWeight}</span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                            {/* Logic: If losing weight, progress is (start - current) / (start - target) */}
                            <div
                                className="h-full bg-primary"
                                style={{ width: `${Math.min(100, Math.max(0, ((startWeight - currentWeight) / (startWeight - targetWeight)) * 100))}%` }}
                            />
                        </div>
                    </div>

                    <div className="p-3 bg-secondary/30 rounded-lg text-sm text-center">
                        {currentWeight > targetWeight
                            ? `باقي ${currentWeight - targetWeight} كغ للوصول للهدف! 🔥`
                            : "لقد وصلت لهدفك! 🎉"}
                    </div>
                </div>
            </div>

            {/* Cultural */}
            <div className="bg-card border border-border rounded-2xl p-5">
                <h4 className="font-bold flex items-center gap-2 mb-4">
                    <Book className="text-purple-500" size={20} /> المكتبة
                </h4>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-500/10 p-4 rounded-xl text-center border border-purple-500/20">
                        <span className="block text-3xl font-black text-purple-500">{readBooks}</span>
                        <span className="text-xs text-muted-foreground">كتب منجزة</span>
                    </div>
                    <div className="bg-secondary/50 p-4 rounded-xl text-center border border-border">
                        <span className="block text-3xl font-black text-foreground">{readingBooks}</span>
                        <span className="text-xs text-muted-foreground">تقرأ حالياً</span>
                    </div>
                </div>

                <div className="mt-4 text-xs text-center text-muted-foreground">
                    "القراءة غذاء الروح... استمر!"
                </div>
            </div>
        </div>
    );
}
