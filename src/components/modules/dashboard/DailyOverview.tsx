"use client";

import { useState } from "react";
import {
    CheckCircle2, Circle, Calendar as CalendarIcon,
    ListTodo, Activity, Moon, Droplet, Share2,
    Plus, Minus, Check, Youtube, Instagram,
    Linkedin, Facebook, Loader2
} from "lucide-react";
import { format, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
    useTasks, useHabits, usePrayer,
    useDailyLogs, useSocial, useAnnualGoals, useEvents
} from "@/hooks";

export function DailyOverview() {
    const today = new Date().toISOString().split('T')[0];
    const { content: socialContent, goals: socialGoals } = useSocial();
    const { events, loading: eventsLoading } = useEvents();
    const [activeTab, setActiveTab] = useState<'schedule' | 'habits' | 'worship' | 'events' | 'water' | 'social'>('schedule');
    const [newTaskTitle, setNewTaskTitle] = useState("");

    // --- Hooks Data ---
    const { tasks, addTask, updateTask } = useTasks(today);
    const { habits, addHabit, updateHabit, logHabit: hookLogHabit, loading: habitsLoading } = useHabits();
    const { logs: prayerLogs, updateLog: updatePrayerLog, createOrUpdateLog: createOrUpdatePrayer } = usePrayer();
    const { logs: dailyLogs, createOrUpdateLog: syncDailyLog, getLogForDate } = useDailyLogs();

    const prayerLog = prayerLogs.find(l => l.date === today);
    const dailyLog = dailyLogs.find(l => l.date === today);
    const completedPrayers = prayerLog ?
        Object.entries(prayerLog)
            .filter(([key, val]) => ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].includes(key) && val === true)
            .map(([key]) => key)
        : [];


    // --- Processing ---

    // Processing
    const goodHabits = habits.filter(h => h.type !== 'bad' && !h.isArchived);
    const habitsWithStatus = goodHabits.map(h => ({
        ...h,
        // @ts-ignore - backend structure check
        completed: (h.logs || []).some((l: any) => l.date === today && l.completed)
    }));

    // Prayers
    const PRAYERS = [
        { key: 'fajr', label: 'الفجر', time: '05:00' },
        { key: 'dhuhr', label: 'الظهر', time: '12:30' },
        { key: 'asr', label: 'العصر', time: '15:45' },
        { key: 'maghrib', label: 'المغرب', time: '18:00' },
        { key: 'isha', label: 'العشاء', time: '19:30' },
    ];

    // Handlers
    const autoLogAchievement = async (text: string) => {
        const existingLog = await getLogForDate(today);
        const achievementText = `\n- ${text}`;

        if (existingLog?.achievements?.includes(text)) return;

        await syncDailyLog({
            date: today,
            achievements: (existingLog?.achievements || "") + achievementText,
            notes: existingLog?.notes || "",
            moodRating: existingLog?.moodRating || undefined
        });
    };

    const handleAddTask = async () => {
        if (!newTaskTitle.trim()) return;

        await addTask({
            title: newTaskTitle.trim(),
            date: today,
            priority: 'medium',
        });
        setNewTaskTitle("");
    };

    const toggleTask = async (id: string, current: boolean, title: string) => {
        await updateTask(id, { completed: !current });
        if (!current) {
            await autoLogAchievement(`أنجزت مهمة: ${title}`);
        }
    };

    const toggleHabit = async (id: string, current: boolean, title: string) => {
        await hookLogHabit(id, today, !current);
        if (!current) {
            await autoLogAchievement(`التزمت بعادة: ${title}`);
        }
    };

    const togglePrayer = async (prayerKey: string, prayerLabel: string) => {
        const isCompleted = completedPrayers.includes(prayerKey);
        await updatePrayerLog(today, { [prayerKey]: !isCompleted });
    };

    // Need to handle water via DailyLogs or specific Health hook if exists
    // For now, let's assume we use DailyLogs notes or a new field?
    // Looking at schema, WaterLog is a separate model.
    // I need useHealth hook. I'll create a simple one or use fetch.
    const updateWater = async (amount: number) => {
        const currentLog = await getLogForDate(today);
        const currentAmount = currentLog?.waterIntake || 0;
        const newAmount = Math.max(0, currentAmount + amount);

        await syncDailyLog({
            date: today,
            waterIntake: newAmount,
            achievements: currentLog?.achievements || "",
            notes: currentLog?.notes || "",
            moodRating: currentLog?.moodRating || 3
        });
    };

    return (
        <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col h-full min-h-[400px]">
            <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/20">
                <h3 className="font-bold text-lg">نظرة اليوم - {activeTab === 'schedule' ? 'المهام' : activeTab === 'habits' ? 'العادات' : activeTab === 'events' ? 'المواعيد' : activeTab === 'worship' ? 'العبادات' : activeTab === 'water' ? 'الماء' : 'التواصل'}</h3>
                <div className="flex gap-1 bg-secondary rounded-lg p-1 overflow-x-auto">
                    {[
                        { id: 'schedule', icon: ListTodo, title: 'المهام' },
                        { id: 'habits', icon: Activity, title: 'العادات' },
                        { id: 'events', icon: CalendarIcon, title: 'المواعيد' },
                        { id: 'worship', icon: Moon, title: 'العبادات' },
                        { id: 'water', icon: Droplet, title: 'الماء' },
                        { id: 'social', icon: Share2, title: 'التواصل' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "p-2 rounded-md transition-all",
                                activeTab === tab.id ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:bg-black/5"
                            )}
                            title={tab.title}
                        >
                            <tab.icon size={18} />
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-4 overflow-y-auto custom-scrollbar flex-1 relative">

                {/* Tasks Tab */}
                {activeTab === 'schedule' && (
                    <div className="space-y-3">
                        {/* Quick Add Input */}
                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                                placeholder="إضافة مهمة سريعة..."
                                className="flex-1 bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                            <button
                                onClick={handleAddTask}
                                className="bg-primary text-primary-foreground p-2 rounded-lg hover:opacity-90 transition-opacity"
                            >
                                <Plus size={18} />
                            </button>
                        </div>

                        {tasks.length === 0 && <p className="text-center text-muted-foreground mt-4 text-sm">لا مهام مسجلة لليوم</p>}
                        {tasks.map(t => (
                            <div key={t.id} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/30 border border-transparent hover:border-primary/20 transition-colors">
                                <button onClick={() => toggleTask(t.id, t.completed, t.title)} className={cn("mt-1", t.completed ? "text-primary" : "text-muted-foreground")}>
                                    {t.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                                </button>
                                <div className={cn("flex-1", t.completed && "line-through opacity-50")}>
                                    <p className="font-medium">{t.title}</p>
                                    <span className="text-xs text-muted-foreground">{t.priority === 'high' ? '🔴 عالي' : t.priority === 'medium' ? '🟡 متوسط' : '🟢 عادي'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Habits Tab */}
                {activeTab === 'habits' && (
                    <div className="space-y-3">
                        <div className="flex justify-end mb-2">
                            <Link href="/habits" className="text-xs text-primary hover:underline flex items-center gap-1">
                                إدارة العادات <ListTodo size={12} />
                            </Link>
                        </div>
                        {habitsWithStatus.length === 0 && <p className="text-center text-muted-foreground mt-10">لا عادات نشطة</p>}
                        {habitsWithStatus.map(h => (
                            <div key={h.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                                <span className={cn("font-medium", h.completed && "line-through opacity-50")}>{h.title}</span>
                                <button
                                    onClick={() => toggleHabit(h.id, h.completed, h.title)}
                                    className={cn("w-8 h-8 rounded-full flex items-center justify-center transition-colors", h.completed ? "bg-primary text-black" : "bg-card border border-border")}
                                >
                                    {h.completed && <CheckCircle2 size={18} />}
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                    <div className="space-y-3 relative">
                        {eventsLoading ? (
                            <p className="text-center text-muted-foreground mt-10">جاري التحميل...</p>
                        ) : events.length === 0 ? (
                            <p className="text-center text-muted-foreground mt-10">جدولك فارغ اليوم</p>
                        ) : (
                            <>
                                <div className="absolute top-0 right-3 bottom-0 w-0.5 bg-border z-0" />
                                {events.filter(e => isSameDay(new Date(e.start), new Date())).map(e => (
                                    <div key={e.id} className="relative z-10 flex gap-4 pr-6">
                                        <div className="absolute right-0 top-3 w-6 h-0.5 bg-primary" />
                                        <div className="bg-secondary/40 p-3 rounded-lg border border-border flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                                                    {format(new Date(e.start), 'HH:mm')}
                                                </span>
                                            </div>
                                            <p className="font-bold">{e.title}</p>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                )}

                {/* Worship Tab */}
                {activeTab === 'worship' && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-1">
                            {PRAYERS.map(prayer => {
                                const isDone = completedPrayers.includes(prayer.key);
                                return (
                                    <button
                                        key={prayer.key}
                                        onClick={() => togglePrayer(prayer.key, prayer.label)}
                                        className={cn(
                                            "flex items-center justify-between p-3 rounded-xl border transition-all",
                                            isDone ? "bg-primary/10 border-primary text-primary" : "bg-secondary/20 border-border hover:bg-secondary/40"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center", isDone ? "border-primary bg-primary text-white" : "border-muted-foreground")}>
                                                {isDone && <Check size={12} />}
                                            </div>
                                            <span className="font-bold text-sm">{prayer.label}</span>
                                        </div>
                                        <span className="text-xs font-mono opacity-70">{prayer.time}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <Link href="/religious" className="p-3 bg-secondary/30 rounded-xl text-center block hover:bg-secondary/50 transition-colors">
                            <span className="text-xs text-muted-foreground">صفحات قرآن اليوم</span>
                            <div className="text-xl font-black mt-1">
                                {prayerLog?.notes?.includes('quran:') ? prayerLog.notes.split('quran:')[1].split(' ')[0] : 0} <span className="text-xs font-normal">صفحة</span>
                            </div>
                        </Link>
                    </div>
                )}

                {/* Water Tab */}
                {activeTab === 'water' && (
                    <div className="flex flex-col items-center justify-center h-full py-6">
                        <div className="relative mb-8 group cursor-pointer" onClick={() => updateWater(1)}>
                            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full group-hover:bg-blue-500/30 transition-all" />
                            <div className="relative z-10">
                                <Droplet size={80} className={cn("text-blue-500 transition-transform active:scale-95", (dailyLog?.waterIntake || 0) > 0 ? "fill-blue-500" : "")} />
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white font-black text-2xl drop-shadow-md">
                                    {(dailyLog?.waterIntake || 0)}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-6">
                            <button onClick={() => updateWater(-1)} className="p-4 rounded-full bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-red-500 transition-colors">
                                <Minus size={24} />
                            </button>
                            <button onClick={() => updateWater(1)} className="p-4 rounded-full bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/25 transition-all active:scale-95">
                                <Plus size={24} />
                            </button>
                        </div>
                        <p className="mt-8 text-muted-foreground text-sm">هدفك اليومي: 8 أكواب</p>
                    </div>
                )}

                {/* Social Tab */}
                {activeTab === 'social' && (
                    <div className="space-y-3">
                        {socialContent.length === 0 ? (
                            <div className="text-center py-6">
                                <div className="mb-4">
                                    <p className="text-muted-foreground text-sm mb-4">لا محتوى مجدول لليوم. إليك أهدافك:</p>
                                    <div className="grid grid-cols-2 gap-2 text-right">
                                        {socialGoals.length > 0 ? socialGoals.map(g => (
                                            <div key={g.platform} className="bg-secondary/20 p-2 rounded-lg flex items-center justify-between border border-border">
                                                <div className="flex items-center gap-2">
                                                    {g.platform === 'youtube' && <Youtube size={16} className="text-red-500" />}
                                                    {g.platform === 'instagram' && <Instagram size={16} className="text-pink-500" />}
                                                    {g.platform === 'linkedin' && <Linkedin size={16} className="text-blue-700" />}
                                                    {g.platform === 'facebook' && <Facebook size={16} className="text-blue-600" />}
                                                    {g.platform === 'tiktok' && <span className="text-xs font-bold">Tk</span>}
                                                    <span className="text-xs font-bold capitalize">{g.platform}</span>
                                                </div>
                                                <span className="text-xs font-mono font-bold">{g.targetValue}</span>
                                            </div>
                                        )) : (
                                            <div className="col-span-2 text-xs text-muted-foreground flex justify-between items-center bg-secondary/10 p-2 rounded">
                                                <span>لم تحدد أهدافاً بعد.</span>
                                                <Link href="/settings" className="text-primary hover:underline">
                                                    إعداد الأهداف
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2 justify-center">
                                    <Link href="/social" className="mt-2 text-primary text-xs font-bold hover:underline inline-flex items-center gap-1 border border-primary/20 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-colors">
                                        <Plus size={14} />
                                        جدولة منشور
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            socialContent.map((content: any) => (
                                <div key={content.id} className="p-3 bg-secondary/30 rounded-xl border border-border flex gap-3 items-center">
                                    <div className="p-2 bg-card rounded-lg">
                                        {content.platform === 'youtube' && <Youtube size={20} className="text-red-500" />}
                                        {content.platform === 'instagram' && <Instagram size={20} className="text-pink-500" />}
                                        {content.platform === 'linkedin' && <Linkedin size={20} className="text-blue-700" />}
                                        {content.platform === 'facebook' && <Facebook size={20} className="text-blue-600" />}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-sm line-clamp-1">{content.title}</p>
                                        <span className={cn(
                                            "text-[10px] px-2 py-0.5 rounded-full",
                                            content.status === 'published' ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                                        )}>
                                            {content.status === 'published' ? 'تم النشر' : 'قيد العمل'}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}
