"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { CheckCircle2, Clock, Calendar, ArrowUpRight, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function DailyFocusWidget() {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [userStats, setUserStats] = useState({ dayCount: 1, progress: 0 });
    const [highPriorityTasks, setHighPriorityTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);

        const fetchData = async () => {
            try {
                // 1. Fetch Gamification & Narrative Stats
                const statsRes = await fetch('/api/user/gamification');
                if (statsRes.ok) {
                    const statsData = await statsRes.json();
                    setUserStats({
                        dayCount: statsData.dayCount || 1,
                        progress: statsData.progress || 0
                    });
                }

                // 2. Fetch Tasks (Filter High Priority for today)
                const tasksRes = await fetch('/api/tasks');
                if (tasksRes.ok) {
                    const allTasks = await tasksRes.json();
                    const todayStr = format(new Date(), 'yyyy-MM-dd');
                    const filtered = allTasks
                        .filter((t: any) => t.priority === 'high' && t.date === todayStr && !t.completed)
                        .slice(0, 3);
                    setHighPriorityTasks(filtered);
                }
            } catch (error) {
                console.error("Focus widget fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => clearInterval(timer);
    }, []);

    const toggleTask = async (task: any) => {
        try {
            const res = await fetch(`/api/tasks/${task.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: true })
            });

            if (res.ok) {
                // Award XP
                await fetch('/api/user/gamification/award', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 15, reason: "إنجاز أولوية قصوى" })
                });

                // Refresh local state
                setHighPriorityTasks(prev => prev.filter(t => t.id !== task.id));
                // Notify sidebar
                window.dispatchEvent(new Event('xpAwarded'));
            }
        } catch (error) {
            console.error("Failed to toggle task in widget:", error);
        }
    };

    if (loading) {
        return (
            <div className="bg-card/50 border border-border h-48 rounded-2xl animate-pulse" />
        );
    }

    return (
        <div className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-2xl p-6 relative overflow-hidden" dir="rtl">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">

                {/* Greeting & Date */}
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="bg-primary/20 text-primary text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
                            اليوم {userStats.dayCount} من 365
                        </div>
                        <span className="text-xs text-muted-foreground font-medium italic">رحلة التحول</span>
                    </div>
                    <h2 className="text-3xl font-black flex items-center gap-2 mb-2">
                        <span>السلام عليكم،</span>
                        <span className="text-primary">{format(new Date(), 'eeee', { locale: ar })} 🙌</span>
                    </h2>
                    <p className="text-muted-foreground text-lg flex items-center gap-2">
                        <Calendar size={18} />
                        {format(new Date(), 'd MMMM yyyy', { locale: ar })}
                    </p>
                </div>

                {/* Mini Stats */}
                <div className="flex gap-4">
                    <div className="bg-background/50 backdrop-blur-sm border border-border p-3 rounded-xl flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                            <Clock size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">الوقت الآن</p>
                            <p className="font-bold font-mono text-lg">{format(currentTime, 'hh:mm a')}</p>
                        </div>
                    </div>

                    <div className="bg-background/50 backdrop-blur-sm border border-border p-3 rounded-xl flex items-center gap-3">
                        <div className="p-2 bg-orange-500/10 text-orange-500 rounded-lg">
                            <Flame size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">تقدمك العام</p>
                            <div className="flex items-center gap-2">
                                <p className="font-bold text-lg">{Math.round(userStats.progress)}%</p>
                                <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-orange-500 transition-all" style={{ width: `${userStats.progress}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top 3 Focus Tasks */}
            <div className="mt-8 relative z-10">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TargetIcon />
                    الأولويات القصوى لليوم
                </h3>

                <div className="grid md:grid-cols-3 gap-3">
                    {highPriorityTasks.length > 0 ? (
                        highPriorityTasks.map(task => (
                            <div
                                key={task.id}
                                className="bg-card/80 border border-border p-4 rounded-xl flex justify-between items-center group hover:border-primary/50 transition-colors cursor-pointer"
                                onClick={() => toggleTask(task)}
                            >
                                <span className="font-medium truncate">{task.title}</span>
                                <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center transition-all group-hover:border-primary group-hover:scale-110">
                                    <CheckCircle2 size={16} className="opacity-0 group-hover:opacity-50" />
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-6 text-center border border-dashed border-border rounded-xl text-muted-foreground bg-secondary/30">
                            <p>رائع! لا توجد مهام عالية الأولوية معلقة. استمتع بيومك! 🎉</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function TargetIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-crosshair"><circle cx="12" cy="12" r="10" /><line x1="22" y1="12" x2="18" y2="12" /><line x1="6" y1="12" x2="2" y2="12" /><line x1="12" y1="6" x2="12" y2="2" /><line x1="12" y1="22" x2="12" y2="18" /></svg>
    )
}
