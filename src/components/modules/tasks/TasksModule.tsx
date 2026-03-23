"use client";

import { useState, useEffect } from "react";
import { useTasks } from "@/hooks";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
    ListTodo,
    Plus,
    Check,
    Circle,
    Trash2,
    Flag,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";

const PRIORITY_COLORS = {
    low: "text-blue-500",
    medium: "text-yellow-500",
    high: "text-red-500"
};

const PRIORITY_BG = {
    low: "bg-blue-500/10 border-blue-500/30",
    medium: "bg-yellow-500/10 border-yellow-500/30",
    high: "bg-red-500/10 border-red-500/30"
};

export default function TasksModule() {
    const [mounted, setMounted] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
    const [isAdding, setIsAdding] = useState(false);

    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const { tasks: allTasks, loading, addTask, updateTask, deleteTask: removeTask } = useTasks();

    // Filter tasks for selected date
    const tasks = allTasks.filter(t => t.date === dateStr);
    const completedCount = tasks.filter(t => t.completed).length;
    const totalCount = tasks.length;

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleAddTask = async () => {
        if (!newTaskTitle.trim()) return;

        try {
            await addTask({
                title: newTaskTitle.trim(),
                date: dateStr,
                completed: false,
                priority: newTaskPriority,
            });
            setNewTaskTitle("");
            setIsAdding(false);
        } catch (error) {
            console.error("Failed to add task:", error);
        }
    };

    const toggleTaskStatus = async (id: string, completed: boolean) => {
        try {
            await updateTask(id, { completed: !completed });

            // Award XP if task is newly completed
            if (!completed) {
                await fetch('/api/user/gamification/award', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 10, reason: "إكمال مهمة" })
                });
                // Notify sidebar to refresh XP
                window.dispatchEvent(new Event('xpAwarded'));
            }
        } catch (error) {
            console.error("Failed to toggle task:", error);
        }
    };

    const handleDeleteTask = async (id: string) => {
        try {
            await removeTask(id);
        } catch (error) {
            console.error("Failed to delete task:", error);
        }
    };

    const goToPreviousDay = () => {
        setSelectedDate(prev => new Date(prev.getTime() - 86400000));
    };

    const goToNextDay = () => {
        setSelectedDate(prev => new Date(prev.getTime() + 86400000));
    };

    const goToToday = () => {
        setSelectedDate(new Date());
    };

    if (!mounted) return null;

    return (
        <div className="space-y-8 max-w-4xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="border-b border-border pb-6">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                    <ListTodo className="text-primary" size={40} />
                    المهام اليومية
                </h1>
                <p className="text-muted-foreground text-lg">
                    نظّم يومك وحقق أهدافك
                </p>
            </div>

            {/* Date Navigator */}
            <div className="flex items-center justify-between bg-card border border-border rounded-xl p-4">
                <button
                    onClick={goToPreviousDay}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                    <ChevronRight size={24} />
                </button>

                <div className="text-center">
                    <p className="text-2xl font-bold">
                        {format(selectedDate, "EEEE", { locale: ar })}
                    </p>
                    <p className="text-muted-foreground">
                        {format(selectedDate, "d MMMM yyyy", { locale: ar })}
                    </p>
                </div>

                <button
                    onClick={goToNextDay}
                    className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-3">
                <button
                    onClick={goToToday}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg transition-colors"
                >
                    <Calendar size={18} />
                    اليوم
                </button>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg transition-colors hover:opacity-90"
                >
                    <Plus size={18} />
                    إضافة مهمة
                </button>
            </div>

            {/* Progress */}
            {totalCount > 0 && (
                <div className="bg-card border border-border rounded-xl p-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">تقدم اليوم</span>
                        <span className="text-primary font-bold">{completedCount}/{totalCount}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${(completedCount / totalCount) * 100}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Add Task Form */}
            {isAdding && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                    <h3 className="font-bold mb-4">إضافة مهمة جديدة</h3>
                    <div className="space-y-4">
                        <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="عنوان المهمة..."
                            className="w-full bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                            autoFocus
                            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                        />
                        <div className="flex gap-2">
                            <span className="text-sm text-muted-foreground self-center">الأولوية:</span>
                            {(["low", "medium", "high"] as const).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setNewTaskPriority(p)}
                                    className={cn(
                                        "px-3 py-1 rounded-lg border text-sm transition-all",
                                        newTaskPriority === p
                                            ? PRIORITY_BG[p]
                                            : "border-border hover:border-muted-foreground"
                                    )}
                                >
                                    <Flag size={14} className={cn("inline ml-1", PRIORITY_COLORS[p])} />
                                    {p === "low" ? "منخفضة" : p === "medium" ? "متوسطة" : "عالية"}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setIsAdding(false)}
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleAddTask}
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium"
                            >
                                إضافة
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tasks List */}
            <div className="space-y-3">
                {tasks.length === 0 ? (
                    <EmptyState
                        icon={ListTodo}
                        title="لا توجد مهام لهذا اليوم"
                        description="ابدأ بإضافة أول مهمة لك اليوم ونظم وقتك بذكاء لتحصل على XP!"
                        actionLabel="إضافة مهمة جديدة"
                        actionHref="#" // Logic handled by onClick in parent but can be used for deep links
                    />
                ) : (
                    tasks
                        .sort((a, b) => {
                            // Sort: incomplete first, then by priority
                            if (a.completed !== b.completed) return a.completed ? 1 : -1;
                            const priorityOrder = { high: 0, medium: 1, low: 2 };
                            return priorityOrder[a.priority] - priorityOrder[b.priority];
                        })
                        .map((task) => (
                            <div
                                key={task.id}
                                className={cn(
                                    "group flex items-center gap-4 p-4 bg-card border border-border rounded-xl transition-all",
                                    task.completed && "opacity-60"
                                )}
                            >
                                <button
                                    onClick={() => toggleTaskStatus(task.id, task.completed)}
                                    className={cn(
                                        "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                                        task.completed
                                            ? "bg-primary border-primary text-primary-foreground"
                                            : "border-muted-foreground hover:border-primary"
                                    )}
                                >
                                    {task.completed && <Check size={14} />}
                                </button>
                                <div className="flex-1">
                                    <p className={cn(
                                        "font-medium transition-all",
                                        task.completed && "line-through text-muted-foreground"
                                    )}>
                                        {task.title}
                                    </p>
                                </div>
                                <Flag size={16} className={PRIORITY_COLORS[task.priority]} />
                                <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded-lg text-red-500 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                )}
            </div>
        </div>
    );
}
