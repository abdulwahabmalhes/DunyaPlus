"use client";

import { useState } from "react";
import { useReligiousTasks, usePrayer, useDailyLogs, type ReligiousTask } from "@/hooks";
import { Plus, Trash2, Check, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

import { useDialog } from "@/components/ui/GlobalDialog";

interface DailyReligiousTasksProps {
    targetDate?: string; // YYYY-MM-DD
}

export function DailyReligiousTasks({ targetDate }: DailyReligiousTasksProps) {
    const { showConfirm } = useDialog();
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [newTaskType, setNewTaskType] = useState<ReligiousTask['type']>('quran');

    const { tasks, addTask: hookAddTask, deleteTask: hookDeleteTask } = useReligiousTasks();
    const { logs: prayerLogs, updateLog: hookUpdatePrayerLog } = usePrayer();
    const { createOrUpdateLog: hookUpdateDailyLog, getLogForDate } = useDailyLogs();

    const selectedDateStr = targetDate || format(new Date(), 'yyyy-MM-dd');
    const worshipLog = prayerLogs.find(l => l.date === selectedDateStr);

    const handleAddTask = async () => {
        if (!newTaskTitle.trim()) return;
        await hookAddTask({
            title: newTaskTitle,
            type: newTaskType,
            isDaily: true
        });
        setNewTaskTitle("");
    };

    const handleDeleteTask = async (id: string) => {
        if (await showConfirm("حذف هذه المهمة من القائمة اليومية؟")) {
            await hookDeleteTask(id);
        }
    };

    const toggleTask = async (taskId: string, taskTitle: string) => {
        const currentCompleted = worshipLog?.customTasks || [];
        const isCompleted = currentCompleted.includes(taskId);

        let newCompleted: string[];
        if (isCompleted) {
            newCompleted = currentCompleted.filter(id => id !== taskId);
        } else {
            newCompleted = [...currentCompleted, taskId];
        }

        // 1. Update Worship Log (PrayerLog)
        await hookUpdatePrayerLog(selectedDateStr, { customTasks: newCompleted });

        // 2. Sync with "What I Achieved Today" (Daily Log)
        const dailyLog = await getLogForDate(selectedDateStr);
        let currentAchievements = dailyLog?.achievements || "";
        const achievementText = `\n- أتممت: ${taskTitle} (ديني)`;

        if (!isCompleted) {
            if (!currentAchievements.includes(achievementText.trim())) {
                await hookUpdateDailyLog({
                    date: selectedDateStr,
                    achievements: currentAchievements + achievementText,
                    notes: dailyLog?.notes || "",
                    moodRating: dailyLog?.moodRating || 3,
                    waterIntake: dailyLog?.waterIntake || 0
                });
            }
        } else {
            const escapedTitle = taskTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`\\n- أتممت: ${escapedTitle} \\(ديني\\)`, 'g');
            const newText = currentAchievements.replace(regex, "").trim();
            await hookUpdateDailyLog({
                date: selectedDateStr,
                achievements: newText,
                notes: dailyLog?.notes || "",
                moodRating: dailyLog?.moodRating || 3,
                waterIntake: dailyLog?.waterIntake || 0
            });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Check className="text-primary" size={24} /> وردك اليومي
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        حدد السور والأذكار التي تريد الالتزام بها يومياً.
                    </p>
                </div>
            </div>

            {/* Add Task Form */}
            <div className="bg-secondary/30 rounded-xl p-4 flex gap-2 items-center flex-wrap md:flex-nowrap">
                <select
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value as any)}
                    className="bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
                >
                    <option value="quran">قرآن (سورة)</option>
                    <option value="adhkar">أذكار / تسبيح</option>
                    <option value="other">عمل صالح آخر</option>
                </select>
                <input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="مثال: سورة البقرة، الاستغفار 100 مرة..."
                    className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                />
                <button
                    onClick={handleAddTask}
                    className="bg-primary text-primary-foreground p-2 rounded-lg hover:bg-primary/90 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Tasks List */}
            <div className="grid gap-3">
                {tasks.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border">
                        <p>لا توجد مهام يومية مضافة.</p>
                        <p className="text-xs mt-1">أضف سوراً أو أذكاراً للبدء.</p>
                    </div>
                )}
                {tasks.map(task => {
                    const isCompleted = worshipLog?.customTasks?.includes(task.id);
                    return (
                        <div
                            key={task.id}
                            className={cn(
                                "flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer group",
                                isCompleted
                                    ? "bg-green-500/10 border-green-500/30"
                                    : "bg-card border-border hover:border-primary/50"
                            )}
                            onClick={() => toggleTask(task.id, task.title)}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                                    isCompleted ? "bg-green-500 border-green-500 text-white" : "border-muted-foreground"
                                )}>
                                    {isCompleted && <Check size={14} />}
                                </div>
                                <span className={cn("font-bold", isCompleted && "text-muted-foreground line-through")}>
                                    {task.title}
                                </span>
                                <span className="text-[10px] bg-secondary px-2 py-0.5 rounded text-muted-foreground">
                                    {task.type === 'quran' ? 'قرآن' : task.type === 'adhkar' ? 'ذكر' : 'عام'}
                                </span>
                            </div>

                            <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }}
                                className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
