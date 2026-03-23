"use client";

import { format, subDays } from "date-fns";
import { ar } from "date-fns/locale";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, CheckCircle2 } from "lucide-react";
import { useFinance } from "@/hooks/useFinance";
import { useTasks } from "@/hooks/useTasks";
import { useHabits } from "@/hooks/useHabits";

export function DashboardCharts() {
    const { transactions = [] } = useFinance();
    const { tasks: allTasks = [] } = useTasks();
    const { habitLogs = [] } = useHabits();

    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = subDays(new Date(), 6 - i);
        return format(d, 'yyyy-MM-dd');
    });

    // 1. Finance Data (Last 7 days expenses)
    const financeData = last7Days.map(date => {
        const dayTransactions = transactions.filter(t => t.date && t.date.startsWith(date));
        const expense = dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        return {
            date: format(new Date(date), 'EEE', { locale: ar }),
            expenses: expense
        };
    });

    const totalExpensesInPeriod = financeData.reduce((sum, d) => sum + d.expenses, 0);

    // 2. Productivity Data (Tasks + Habits)
    const taskData = last7Days.map(date => {
        const dailyTasksCount = allTasks.filter(t => t.date === date && t.completed).length;
        const dailyHabitsCount = habitLogs.filter(l => l.date === date).length;
        return {
            date: format(new Date(date), 'EEE', { locale: ar }),
            score: dailyTasksCount + dailyHabitsCount
        };
    });


    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">

            {/* Finance Chart */}
            <div className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-green-500/10 rounded-lg text-green-500">
                        <TrendingUp size={20} />
                    </div>
                    <h3 className="font-bold">المصروفات اليومية (آخر 7 أيام)</h3>
                </div>
                <div className="h-[250px] w-full dir-ltr relative">
                    {totalExpensesInPeriod === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[1px] z-10">
                            <p className="text-muted-foreground text-sm">لا بيانات مالية لهذا الأسبوع</p>
                        </div>
                    )}
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={financeData}>
                            <defs>
                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#111', borderRadius: '8px', border: '1px solid #333' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="expenses" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} activeDot={{ r: 6 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Productivity Chart */}
            <div className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                        <CheckCircle2 size={20} />
                    </div>
                    <h3 className="font-bold">مؤشر الإنتاجية (مهام + عادات)</h3>
                </div>
                <div className="h-[250px] w-full dir-ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={taskData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                cursor={{ fill: '#ffffff10' }}
                                contentStyle={{ backgroundColor: '#111', borderRadius: '8px', border: '1px solid #333' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
}
