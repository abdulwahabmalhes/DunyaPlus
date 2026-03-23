"use client";

import { Book, Scale, Coins, Podcast, Youtube, Languages } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/SettingsContext";
import { useFinance } from "@/hooks/useFinance";
import { useHealth } from "@/hooks/useHealth";
import { useCultural } from "@/hooks/useCultural";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export function DashboardSummary() {
    const { settings, currency } = useSettings();
    const router = useRouter();

    const [mounted, setMounted] = useState(false);
    const { stats: financeStats } = useFinance();
    const { weights } = useHealth();
    const { books, podcasts, youtubeVideos, languageLogs } = useCultural();

    // Books
    const readBooks = books.filter(b => b.status === "completed").length;

    // Weight
    const healthGoals = settings?.healthGoals as any;
    const startWeight = healthGoals?.startWeight || 0;
    const targetWeight = healthGoals?.targetWeight || 0;
    const currentWeight = weights.length > 0 ? weights[weights.length - 1].weight : startWeight;

    // Finance
    const totalExpense = financeStats?.totalExpenses || 0;
    const balance = financeStats?.balance || 0;

    // Cultural
    const finishedPodcasts = podcasts.filter(p => p.status === 'completed').length;
    const watchedYoutube = youtubeVideos.filter(y => y.status === 'watched').length;
    const totalLangMinutes = languageLogs.reduce((sum, l) => sum + l.duration, 0);


    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
            {/* Finance Card */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between group hover:border-green-500/50 transition-all">
                <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold flex items-center gap-2 text-green-600">
                        <Coins size={20} /> المالية
                    </h4>
                </div>
                <div className="space-y-4">
                    <div>
                        <span className="text-xs text-muted-foreground block mb-1">الرصيد الحالي</span>
                        <span className="text-3xl font-black font-mono tracking-tight" dir="ltr">
                            {balance.toLocaleString()} <span className="text-sm text-muted-foreground">{currency}</span>
                        </span>
                    </div>
                    <div className="bg-red-500/10 p-3 rounded-lg flex justify-between items-center text-red-600">
                        <span className="text-xs font-bold">مصروفاتك</span>
                        <span className="font-bold font-mono text-sm">{totalExpense.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Health Card */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between group hover:border-blue-500/50 transition-all">
                <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold flex items-center gap-2 text-blue-500">
                        <Scale size={20} /> الصحة
                    </h4>
                    <span className="text-xl font-black font-mono">{currentWeight} <span className="text-xs text-muted-foreground">kg</span></span>
                </div>
                <div className="space-y-4">
                    <div className="h-2 bg-secondary rounded-full overflow-hidden mt-2">
                        <div
                            className="h-full bg-blue-500"
                            style={{ width: `${Math.min(100, Math.max(0, ((startWeight - currentWeight) / (startWeight - targetWeight)) * 100))}%` }}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center text-xs text-muted-foreground">
                        <div className="bg-secondary/30 p-2 rounded">
                            <span className="block font-bold text-foreground">{(startWeight - currentWeight).toFixed(1)}</span>
                            خسرت
                        </div>
                        <div className="bg-secondary/30 p-2 rounded">
                            <span className="block font-bold text-foreground">{(currentWeight - targetWeight).toFixed(1)}</span>
                            متبقي
                        </div>
                    </div>
                </div>
            </div>

            {/* Cultural Card */}
            <div className="bg-card border border-border rounded-2xl p-5 group hover:border-purple-500/50 transition-all">
                <h4 className="font-bold flex items-center gap-2 mb-4 text-purple-500">
                    <Book size={20} /> الثقافة والتعلم
                </h4>

                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/30 p-3 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-secondary/50 transition-colors">
                        <span className="text-2xl font-black">{readBooks}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Book size={10} /> كتب
                        </span>
                    </div>
                    <div className="bg-secondary/30 p-3 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-secondary/50 transition-colors">
                        <span className="text-2xl font-black">{finishedPodcasts}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Podcast size={10} /> بودكاست
                        </span>
                    </div>
                    <div className="bg-secondary/30 p-3 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-secondary/50 transition-colors">
                        <span className="text-2xl font-black">{watchedYoutube}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Youtube size={10} /> فيديو
                        </span>
                    </div>
                    <div className="bg-secondary/30 p-3 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-secondary/50 transition-colors">
                        <span className="text-2xl font-black">{(totalLangMinutes / 60).toFixed(1)}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Languages size={10} /> ساعات لغة
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
