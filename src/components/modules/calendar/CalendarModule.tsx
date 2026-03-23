"use client";

import { useState, useEffect } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, startOfWeek, endOfWeek, addDays, subWeeks, addWeeks, getHours, setHours, setMinutes } from "date-fns";
import { ar } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, List, AlertCircle, X, Clock, Pencil, Trash2, CheckSquare, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTasks, useHabits, useEvents, useDailyLogs, type CalendarEvent } from "@/hooks";
import { motion, AnimatePresence } from "framer-motion";
import { useDialog } from "@/components/ui/GlobalDialog";
import { useToast } from "@/components/ui/Toast";

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarModule() {
    const { showConfirm } = useDialog();
    const { showToast } = useToast();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<ViewMode>('month');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEventId, setEditingEventId] = useState<string | null>(null);

    // New Event Form State
    const [eventTitle, setEventTitle] = useState("");
    const [eventType, setEventType] = useState<CalendarEvent['type']>('task');
    const [eventTime, setEventTime] = useState("09:00");
    const [eventDuration, setEventDuration] = useState("1"); // hours

    // Daily Log State
    const [achievements, setAchievements] = useState("");
    const [notes, setNotes] = useState("");

    const { events, addEvent, updateEvent, deleteEvent } = useEvents();
    const { habits, logHabit: hookLogHabit, habitLogs } = useHabits();
    const { tasks: allTasks } = useTasks(format(selectedDate, 'yyyy-MM-dd'));
    const { logs: dailyLogs, createOrUpdateLog: syncDailyLog, getLogForDate } = useDailyLogs();

    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    const selectedDateEvents = events.filter((e: any) => isSameDay(new Date(e.start), selectedDate));
    const completedTasks = allTasks.filter(t => t.completed);

    const handleToggleHabit = async (habitId: string, currentState: boolean) => {
        const dateKey = format(selectedDate, 'yyyy-MM-dd');
        await hookLogHabit(habitId, dateKey, !currentState);
    };

    // Fetch Daily Log for selected Date (Effect replaces useLiveQuery)
    useEffect(() => {
        const loadLog = async () => {
            const dateKey = format(selectedDate, 'yyyy-MM-dd');
            const log = await getLogForDate(dateKey);
            if (log) {
                setAchievements(log.achievements || "");
                setNotes(log.notes || "");
            } else {
                setAchievements("");
                setNotes("");
            }
        };
        loadLog();
    }, [selectedDate, getLogForDate]);

    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    const handleSaveEvent = async () => {
        if (!eventTitle) return;

        // Construct Date objects
        const startDateTime = new Date(selectedDate);
        const [hours, minutes] = eventTime.split(':').map(Number);
        startDateTime.setHours(hours, minutes);

        const endDateTime = new Date(startDateTime);
        endDateTime.setHours(hours + Number(eventDuration));

        const eventData: any = {
            title: eventTitle,
            type: eventType,
            start: startDateTime.toISOString(),
            end: endDateTime.toISOString(),
            status: 'pending'
        };

        if (editingEventId) {
            await updateEvent(editingEventId, eventData);
        } else {
            await addEvent(eventData);
        }

        setIsModalOpen(false);
        setEditingEventId(null);
        setEventTitle("");
        setEventTime("09:00");
    };

    const handleSaveLog = async () => {
        const dateKey = format(selectedDate, 'yyyy-MM-dd');
        const currentLog = await getLogForDate(dateKey);

        await syncDailyLog({
            date: dateKey,
            achievements,
            notes,
            moodRating: currentLog?.moodRating || 3,
            waterIntake: currentLog?.waterIntake || 0
        });
        showToast("تم حفظ السجل بنجاح", 'success');
    };

    const handleEditEvent = (event: CalendarEvent) => {
        setEditingEventId(event.id);
        setEventTitle(event.title);
        setEventType(event.type);
        setEventTime(format(new Date(event.start), 'HH:mm'));
        // Calculate duration approx
        const duration = (new Date(event.end).getTime() - new Date(event.start).getTime()) / (1000 * 60 * 60);
        setEventDuration(duration.toString());
        setIsModalOpen(true);
    };

    const handleDeleteEvent = async (id: string) => {
        if (await showConfirm('هل أنت متأكد من حذف هذا الحدث؟')) {
            await deleteEvent(id);
        }
    };

    const nextPeriod = () => {
        if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
        if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
        if (viewMode === 'day') {
            const nextDay = addDays(currentDate, 1);
            setCurrentDate(nextDay);
            setSelectedDate(nextDay);
        }
    };

    const prevPeriod = () => {
        if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
        if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
        if (viewMode === 'day') {
            const prevDay = addDays(currentDate, -1);
            setCurrentDate(prevDay);
            setSelectedDate(prevDay);
        }
    };

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    return (
        <div className="h-[calc(100vh-2rem)] flex flex-col gap-4 relative" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card p-4 rounded-xl border border-border">
                <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold capitalize">
                        {viewMode === 'day' ? format(currentDate, 'd MMMM yyyy', { locale: ar }) : format(currentDate, 'MMMM yyyy', { locale: ar })}
                    </h2>
                    <div className="flex items-center bg-secondary rounded-lg p-1">
                        <button onClick={nextPeriod} className="p-1 hover:bg-background rounded-md transition-colors"><ChevronRight size={20} /></button>
                        <button onClick={() => setCurrentDate(new Date())} className="px-3 text-xs font-medium hover:text-primary transition-colors">اليوم</button>
                        <button onClick={prevPeriod} className="p-1 hover:bg-background rounded-md transition-colors"><ChevronLeft size={20} /></button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex bg-secondary rounded-lg p-1 text-xs font-medium">
                        <button onClick={() => setViewMode('month')} className={cn("px-3 py-1.5 rounded-md transition-all", viewMode === 'month' ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary")}>شهر</button>
                        <button onClick={() => setViewMode('week')} className={cn("px-3 py-1.5 rounded-md transition-all", viewMode === 'week' ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary")}>أسبوع</button>
                        <button onClick={() => {
                            setViewMode('day');
                            setCurrentDate(selectedDate);
                        }} className={cn("px-3 py-1.5 rounded-md transition-all", viewMode === 'day' ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary")}>يوم</button>
                    </div>
                    <button
                        onClick={() => { setIsModalOpen(true); setEditingEventId(null); setEventTitle(""); setEventTime("09:00"); }}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
                    >
                        <Plus size={16} /> حدث جديد
                    </button>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
                {/* Calendar Grid (Month View) */}
                <div className="lg:col-span-3 bg-card rounded-xl border border-border flex flex-col overflow-y-auto h-full custom-scrollbar">
                    {viewMode === 'month' && (
                        <>
                            <div className="grid grid-cols-7 border-b border-border bg-secondary/30 shrink-0">
                                {['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map(day => (
                                    <div key={day} className="py-3 text-center text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                        {day}
                                    </div>
                                ))}
                            </div>
                            <div className="flex-1 grid grid-cols-7 grid-rows-6">
                                {calendarDays.map((day, dayIdx) => {
                                    const isSelected = isSameDay(day, selectedDate);
                                    const dayEvents = events.filter((e: any) => isSameDay(new Date(e.start), day));

                                    return (
                                        <div
                                            key={day.toString()}
                                            onClick={() => setSelectedDate(day)}
                                            className={cn(
                                                "relative border-l border-b border-border/50 p-2 transition-colors hover:bg-secondary/20 cursor-pointer min-h-[80px]",
                                                !isSameMonth(day, monthStart) && "text-muted-foreground/30 bg-secondary/5",
                                                isSelected && "bg-secondary/40 ring-1 ring-inset ring-primary",
                                                dayIdx % 7 === 6 && "border-l-0"
                                            )}
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className={cn(
                                                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                                                    isToday(day) ? "bg-primary text-primary-foreground" : ""
                                                )}>
                                                    {format(day, 'd')}
                                                </span>
                                                {dayEvents.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                                            </div>
                                            <div className="mt-1 space-y-1">
                                                {dayEvents.slice(0, 3).map((event: any) => (
                                                    <div key={event.id} className={cn(
                                                        "text-[10px] truncate px-1.5 py-0.5 rounded border border-border/50",
                                                        event.type === 'meeting' ? 'bg-purple-500/20 text-purple-200' :
                                                            event.type === 'event' ? 'bg-green-500/20 text-green-200' :
                                                                'bg-secondary text-secondary-foreground'
                                                    )}>
                                                        {event.title}
                                                    </div>
                                                ))}
                                                {dayEvents.length > 3 && (
                                                    <div className="text-[9px] text-muted-foreground pr-1">+{dayEvents.length - 3} المزيد</div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Week View */}
                    {viewMode === 'week' && (
                        <>
                            <div className="grid grid-cols-7 border-b border-border bg-secondary/30 shrink-0">
                                {['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map((day, i) => (
                                    <div key={day} className={cn(
                                        "py-3 text-center text-sm font-semibold text-muted-foreground uppercase tracking-wide",
                                        isToday(addDays(startOfWeek(currentDate), i)) && "text-primary"
                                    )}>
                                        {day}
                                        <div className={cn(
                                            "text-xs font-normal mt-1 w-6 h-6 flex items-center justify-center rounded-full mx-auto",
                                            isToday(addDays(startOfWeek(currentDate), i)) && "bg-primary text-primary-foreground"
                                        )}>
                                            {format(addDays(startOfWeek(currentDate), i), 'd')}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex-1 grid grid-cols-7 overflow-y-auto min-h-[500px]">
                                {[0, 1, 2, 3, 4, 5, 6].map(offset => {
                                    const dayDate = addDays(startOfWeek(currentDate), offset);
                                    const dayEvents = events.filter(e => isSameDay(new Date(e.start), dayDate));

                                    return (
                                        <div
                                            key={offset}
                                            className={cn(
                                                "border-l border-border/50 relative min-h-full hover:bg-secondary/10 transition-colors p-1",
                                                offset === 6 && "border-l-0",
                                                isSameDay(dayDate, selectedDate) && "bg-secondary/20"
                                            )}
                                            onClick={() => setSelectedDate(dayDate)}
                                        >
                                            <div className="space-y-2 mt-2">
                                                {dayEvents.map((event: any) => (
                                                    <div
                                                        key={event.id}
                                                        onClick={(e) => { e.stopPropagation(); handleEditEvent(event); }}
                                                        className={cn(
                                                            "text-[10px] p-2 rounded cursor-pointer border border-border/50 hover:opacity-80 transition-opacity shadow-sm",
                                                            event.type === 'meeting' ? 'bg-purple-500/10 border-purple-500/20 text-purple-900 dark:text-purple-100' :
                                                                event.type === 'event' ? 'bg-green-500/10 border-green-500/20 text-green-900 dark:text-green-100' :
                                                                    event.type === 'task' ? 'bg-blue-500/10 border-blue-500/20 text-blue-900 dark:text-blue-100' :
                                                                        'bg-secondary text-secondary-foreground'
                                                        )}
                                                    >
                                                        <div className="font-semibold truncate">{event.title}</div>
                                                        <div className="text-[9px] opacity-70">{format(new Date(event.start), 'HH:mm')}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Schedule List (Below Calendar Grid) - visible in Month/Week view */}
                    {viewMode !== 'day' && (
                        <div className="mt-4 border-t border-border pt-4 px-4 pb-2">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-lg font-bold flex items-center gap-2">
                                    <CalendarIcon size={20} className="text-primary" />
                                    جدول {format(selectedDate, 'EEEE, d MMMM', { locale: ar })}
                                </h4>
                                <button onClick={() => { setIsModalOpen(true); setEditingEventId(null); setEventTitle(""); setEventTime("09:00"); }} className="text-sm bg-primary/10 text-primary px-3 py-1 rounded-full hover:bg-primary/20 transition-colors">
                                    + إضافة حدث
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {events.filter(e => isSameDay(new Date(e.start), selectedDate)).length === 0 ? (
                                    <div className="col-span-full py-8 text-center text-muted-foreground bg-secondary/10 rounded-xl border border-dashed border-border/50">
                                        <div className="flex flex-col items-center gap-2">
                                            <CalendarIcon size={32} className="opacity-20" />
                                            <p>لا توجد أحداث مجدولة لهذا اليوم</p>
                                        </div>
                                    </div>
                                ) : (
                                    events.filter((e: any) => isSameDay(new Date(e.start), selectedDate)).map((event: any) => (
                                        <div key={event.id} className="group relative p-4 rounded-xl bg-card border border-border hover:border-primary/50 transition-all hover:shadow-md flex flex-col gap-2">
                                            <div className="flex justify-between items-start">
                                                <h5 className="font-bold text-base truncate">{event.title}</h5>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEditEvent(event)} className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-md"><Pencil size={14} /></button>
                                                    <button onClick={() => handleDeleteEvent(event.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md"><Trash2 size={14} /></button>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                                                    event.type === 'meeting' ? 'bg-purple-500/10 text-purple-500' :
                                                        event.type === 'event' ? 'bg-green-500/10 text-green-500' :
                                                            'bg-blue-500/10 text-blue-500'
                                                )}>
                                                    {event.type === 'task' ? 'مهمة' : event.type === 'meeting' ? 'اجتماع' : event.type === 'event' ? 'حدث' : 'تذكير'}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {format(new Date(event.start), 'HH:mm')} - {format(new Date(event.end), 'HH:mm')}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* Day View */}
                    {viewMode === 'day' && (
                        <div className="flex flex-col h-full overflow-hidden">
                            <div className="p-4 border-b border-border bg-gradient-to-l from-primary/5 to-transparent flex justify-between items-center">
                                <div>
                                    <h3 className="text-2xl font-bold text-primary">{format(currentDate, 'EEEE', { locale: ar })}</h3>
                                    <p className="text-muted-foreground text-sm">{format(currentDate, 'd MMMM yyyy', { locale: ar })}</p>
                                </div>
                                <div className="text-sm bg-background/50 border border-border px-3 py-1 rounded-full">
                                    {events.filter((e: any) => isSameDay(new Date(e.start), currentDate)).length} أحداث اليوم
                                </div>
                            </div>

                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0 divide-x divide-x-reverse divide-border overflow-hidden">
                                {/* Time Grid Schedule */}
                                <div className="overflow-y-auto p-4 custom-scrollbar">
                                    <h4 className="font-semibold mb-4 text-sm text-muted-foreground">الجدول الزمني</h4>
                                    <div className="space-y-4 relative">
                                        {/* Simple Time slots from 6 AM to 11 PM */}
                                        {Array.from({ length: 18 }).map((_, i) => {
                                            const hour = i + 6;
                                            return (
                                                <div key={hour} className="flex gap-4 relative group min-h-[60px]">
                                                    <div className="w-12 text-xs text-muted-foreground pt-1 sticky left-0">{hour}:00</div>
                                                    <div className="flex-1 border-t border-border/50 relative pt-1">
                                                        {events.filter((e: any) => isSameDay(new Date(e.start), currentDate) && new Date(e.start).getHours() === hour).map((event: any) => (
                                                            <div
                                                                key={event.id}
                                                                onClick={() => handleEditEvent(event)}
                                                                className={cn(
                                                                    "absolute top-1 right-1 left-1 p-2 rounded-md text-xs cursor-pointer hover:scale-[1.02] transition-transform shadow-sm border",
                                                                    event.type === 'meeting' ? 'bg-purple-100 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800' :
                                                                        event.type === 'event' ? 'bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800' :
                                                                            'bg-card border-border'
                                                                )}
                                                            >
                                                                <span className="font-bold block">{event.title}</span>
                                                                <span className="opacity-80 text-[10px]">{format(new Date(event.start), 'HH:mm')} - {format(new Date(event.end), 'HH:mm')}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* Expanded Journal Section */}
                                <div className="flex flex-col h-full bg-secondary/5 overflow-hidden">
                                    <div className="p-4 flex-1 flex flex-col gap-4 overflow-y-auto">
                                        <div>
                                            <h4 className="font-semibold text-lg flex items-center gap-2 mb-2 text-primary">
                                                <Pencil className="w-4 h-4" /> تدوين اليوم
                                            </h4>
                                            <p className="text-xs text-muted-foreground mb-4">وثّق يومك، إنجازاتك، ومشاعرك هنا.</p>
                                        </div>

                                        <div className="space-y-2 flex-1 flex flex-col">
                                            <label className="text-sm font-medium">ماذا أنجزت اليوم؟</label>
                                            <textarea
                                                placeholder="اكتب قائمة بإنجازاتك اليوم..."
                                                className="w-full h-32 bg-card border border-border rounded-xl p-4 text-base focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none resize-none shadow-sm transition-all"
                                                value={achievements}
                                                onChange={(e) => setAchievements(e.target.value)}
                                            />
                                        </div>

                                        <div className="space-y-2 flex-1 flex flex-col">
                                            <label className="text-sm font-medium">ملاحظات وخواطر</label>
                                            <textarea
                                                placeholder="مساحة حرة لأفكارك..."
                                                className="w-full flex-1 min-h-[200px] bg-card border border-border rounded-xl p-4 text-base focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none resize-none shadow-sm transition-all leading-relaxed"
                                                value={notes}
                                                onChange={(e) => setNotes(e.target.value)}
                                            />
                                        </div>

                                        <button
                                            onClick={handleSaveLog}
                                            className="w-full py-3 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold custom-shadow transition-all active:scale-[0.98] mt-2"
                                        >
                                            حفظ تدوينات اليوم
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar: Details & Log */}
                <div className="bg-card rounded-xl border border-border p-4 flex flex-col gap-4 overflow-y-auto h-full custom-scrollbar">
                    <div className="shrink-0 space-y-1 pb-4 border-b border-border">
                        <h3 className="text-xl font-bold">{format(selectedDate, 'EEEE, d MMMM', { locale: ar })}</h3>
                        <p className="text-sm text-muted-foreground">نظرة يومية عامة</p>
                    </div>

                    <div className="space-y-4 border-b border-border pb-4 mb-4">
                        <h4 className="font-bold mb-3 flex items-center gap-2 text-primary">
                            <CheckSquare size={16} /> العادات اليومية
                        </h4>
                        <div className="space-y-2">
                            {habits.length === 0 ? (
                                <p className="text-xs text-muted-foreground italic">لا توجد عادات. أضف عادات من قسم "العادات".</p>
                            ) : (
                                habits.map(habit => {
                                    const log = habitLogs.find((l: any) => l.habitId === habit.id);
                                    const isCompleted = log?.completed || false;
                                    return (
                                        <div key={habit.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/20 hover:bg-secondary/40 transition-colors">
                                            <button
                                                onClick={() => handleToggleHabit(habit.id, isCompleted)}
                                                className={cn(
                                                    "min-w-6 w-6 h-6 rounded-md border flex items-center justify-center transition-all",
                                                    isCompleted ? "bg-green-500 border-green-500 text-white" : "border-muted-foreground/30 hover:border-primary"
                                                )}
                                            >
                                                {isCompleted && <Check size={14} strokeWidth={3} />}
                                            </button>
                                            <span className={cn("text-sm font-medium break-words", isCompleted && "line-through text-muted-foreground")}>{habit.title}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Completed Tasks Section */}
                    {completedTasks.length > 0 && (
                        <div className="space-y-3 border-b border-border pb-4 mb-4">
                            <h4 className="font-bold flex items-center gap-2 text-green-500">
                                <Check size={16} />
                                ماذا أنجزت اليوم ({completedTasks.length})
                            </h4>
                            <div className="space-y-2">
                                {completedTasks.map(task => (
                                    <div key={task.id} className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                                        <Check size={14} className="text-green-500 shrink-0" />
                                        <span className="text-sm line-through text-muted-foreground">{task.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-6">
                        {/* Daily Log Section */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <List size={16} /> السجل اليومي
                            </h4>
                            <textarea
                                placeholder="ماذا أنجزت اليوم؟"
                                className="w-full h-24 bg-card border border-border rounded-lg p-3 text-sm focus:ring-1 focus:ring-primary focus:outline-none resize-none text-foreground placeholder:text-muted-foreground"
                                value={achievements}
                                onChange={(e) => setAchievements(e.target.value)}
                            />
                            <textarea
                                placeholder="ملاحظات وأفكار..."
                                className="w-full h-24 bg-card border border-border rounded-lg p-3 text-sm focus:ring-1 focus:ring-primary focus:outline-none resize-none text-foreground placeholder:text-muted-foreground"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                            />
                            <button
                                onClick={handleSaveLog}
                                className="w-full py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg text-sm font-medium transition-colors"
                            >
                                حفظ السجل
                            </button>
                        </div>
                    </div>
                </div>
            </div >

            {/* New Event Modal Overlay */}
            {
                isModalOpen && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <div className="bg-card w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar rounded-2xl border border-border shadow-2xl p-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold">{editingEventId ? 'تعديل الحدث' : 'إضافة حدث جديد'}</h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-secondary rounded-full transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-muted-foreground">العنوان</label>
                                    <input
                                        type="text"
                                        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                        placeholder="اجتماع مع عميل..."
                                        value={eventTitle}
                                        onChange={(e) => setEventTitle(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">النوع</label>
                                        <select
                                            className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                            value={eventType}
                                            onChange={(e) => setEventType(e.target.value as any)}
                                        >
                                            <option value="task">مهمة</option>
                                            <option value="meeting">اجتماع</option>
                                            <option value="event">حدث</option>
                                            <option value="reminder">تذكير</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">التاريخ</label>
                                        <div className="px-3 py-2 text-sm bg-secondary/50 border border-border rounded-lg text-muted-foreground">
                                            {format(selectedDate, 'MMM d, yyyy', { locale: ar })}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">الوقت</label>
                                        <input
                                            type="time"
                                            className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                            value={eventTime}
                                            onChange={(e) => setEventTime(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">المدة (ساعة)</label>
                                        <input
                                            type="number"
                                            min="0.5"
                                            step="0.5"
                                            className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                            value={eventDuration}
                                            onChange={(e) => setEventDuration(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2 flex gap-3">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-2 rounded-lg border border-border hover:bg-secondary transition-colors text-sm font-medium"
                                >
                                    إلغاء
                                </button>
                                <button
                                    onClick={handleSaveEvent}
                                    className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
                                >
                                    حفظ الحدث
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
