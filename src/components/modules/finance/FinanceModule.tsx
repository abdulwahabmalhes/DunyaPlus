"use client";

import { useState, useEffect } from "react";
import { Plus, DollarSign, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight, Wallet, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useFinance } from "@/hooks/useFinance";
import { useAnnualGoals } from "@/hooks/useAnnualGoals";
import { useDialog } from "@/components/ui/GlobalDialog";
import { useSettings } from "@/context/SettingsContext";


export default function FinanceModule() {
    const { showConfirm } = useDialog();
    const { settings, currency } = useSettings();
    const { transactions, loading: loadingTrans, addTransaction, updateTransaction, deleteTransaction } = useFinance();
    const { goals, updateGoal } = useAnnualGoals();

    const financialGoals = goals.filter(g => g.categoryId === 'finance' || g.text.includes('savings') || g.text.includes('ادخار'));

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [category, setCategory] = useState("");
    const [desc, setDesc] = useState("");
    const [goalAlloc, setGoalAlloc] = useState("");
    const [selectedTransactionGoal, setSelectedTransactionGoal] = useState("");

    // Goal Selection State
    const [activeGoalId, setActiveGoalId] = useState<string>("");

    // Edit Goal State
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [editGoalTarget, setEditGoalTarget] = useState("");
    const [editGoalDeadline, setEditGoalDeadline] = useState("");

    // Set default active goal if none selected but goals exist
    useEffect(() => {
        if (!activeGoalId && financialGoals.length > 0) {
            setActiveGoalId(financialGoals[0].id);
        }
    }, [financialGoals, activeGoalId]);

    const activeGoal = financialGoals.find(g => g.id === activeGoalId);

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null;

    const handleAddTransaction = async () => {
        if (!amount || !category) return;

        const transactionData: any = {
            amount: Number(amount),
            type,
            category,
            description: desc || category,
            date: editingId ? transactions.find(t => t.id === editingId)?.date || new Date().toISOString() : new Date().toISOString(),
            goalContribution: type === 'income' ? Number(goalAlloc) : 0,
            goalId: type === 'income' ? selectedTransactionGoal : undefined,
            currency: 'AED'
        };

        if (editingId) {
            await updateTransaction(editingId, transactionData);
        } else {
            await addTransaction(transactionData);
        }

        setIsAdding(false);
        setEditingId(null);
        setAmount("");
        setCategory("");
        setDesc("");
        setGoalAlloc("");
        setSelectedTransactionGoal("");
    };

    const handleEdit = (t: any) => {
        setEditingId(t.id);
        setAmount(t.amount.toString());
        setType(t.type);
        setCategory(t.category);
        setDesc(t.description);
        setGoalAlloc(t.goalContribution?.toString() || "");
        setSelectedTransactionGoal(t.goalId || "");
        setIsAdding(true);
    };

    const handleDelete = async (id: string) => {
        if (await showConfirm('هل أنت متأكد من حذف هذه المعاملة؟')) {
            await deleteTransaction(id);
        }
    };

    // Calculations
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;

    // Dynamic Goal Logic
    // Allow fallback to "Wedding Legacy" if no goalId but has weddingContribution
    const calculateGoalSaved = (goalId: string) => {
        return transactions.reduce((sum, t) => {
            if (t.goalId === goalId) return sum + (t.goalContribution || 0);
            // Legacy fallback: if active goal is "Wedding" (we might need a real goal for it now), this logic is tricky without migration.
            // For now, strict: only sum if goalId matches.
            return sum;
        }, 0);
    };

    const currentSaved = activeGoal ? calculateGoalSaved(activeGoal.id) : 0;
    const currentTarget = activeGoal?.targetAmount || 1; // avoid div by 0
    const currentProgress = Math.min((currentSaved / currentTarget) * 100, 100);

    // Monthly Requirement Calculation
    const getMonthlyRequirement = () => {
        if (!activeGoal || !activeGoal.targetAmount || !activeGoal.deadline) return null;
        const target = activeGoal.targetAmount;
        const saved = currentSaved;
        const remaining = target - saved;
        if (remaining <= 0) return 0;

        const now = new Date();
        const deadlineDate = new Date(activeGoal.deadline);
        const months = (deadlineDate.getFullYear() - now.getFullYear()) * 12 + (deadlineDate.getMonth() - now.getMonth());

        if (months <= 0) return remaining; // Due now!
        return Math.ceil(remaining / months);
    };

    const monthlyReq = getMonthlyRequirement();


    const handleUpdateGoal = async () => {
        if (!activeGoalId) return;
        await updateGoal(activeGoalId, {
            targetAmount: Number(editGoalTarget),
            deadline: editGoalDeadline
        });
        setIsEditingGoal(false);
    };

    const openEditGoal = () => {
        if (!activeGoal) return;
        setEditGoalTarget(activeGoal.targetAmount?.toString() || "");
        setEditGoalDeadline(activeGoal.deadline || "");
        setIsEditingGoal(true);
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* ... Header and Summary Cards ... */}

            {/* (Header and Summary Cards kept same, just ensuring wrapper context if needed, but I am replacing the module... wait, replace_file_content replaces CHUNKS. I should target the return statement mostly or the widget part)
               Actually, I need to insert the state hooks earlier.
            */}
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <Wallet className="text-primary" size={40} />
                        المركز المالي
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        تتبع كل فلس. ابنِ المستقبل.
                    </p>
                </div>
                <button
                    onClick={() => { setIsAdding(!isAdding); setEditingId(null); setAmount(""); setCategory(""); setDesc(""); setGoalAlloc(""); }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-bold"
                >
                    <Plus size={20} /> إضافة معاملة
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="z-10 relative">
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">الرصيد الإجمالي</p>
                        <h3 className="text-3xl font-black flex items-center gap-1">
                            {balance.toLocaleString()} <span className="text-lg font-bold text-muted-foreground">{currency}</span>
                        </h3>
                    </div>
                    <div className="absolute left-[-20px] bottom-[-20px] opacity-5 transform scale-x-[-1]">
                        <DollarSign size={150} />
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                            <ArrowUpRight size={14} className="text-green-500" /> الدخل
                        </p>
                        <h3 className="text-2xl font-bold text-green-500">
                            +{totalIncome.toLocaleString()} <span className="text-xs">{currency}</span>
                        </h3>
                    </div>
                    <div className="p-3 bg-green-500/10 text-green-500 rounded-full">
                        <TrendingUp size={24} />
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                            <ArrowDownRight size={14} className="text-red-500" /> المصاريف
                        </p>
                        <h3 className="text-2xl font-bold text-red-500">
                            -{totalExpense.toLocaleString()} <span className="text-xs">{currency}</span>
                        </h3>
                    </div>
                    <div className="p-3 bg-red-500/10 text-red-500 rounded-full">
                        <TrendingDown size={24} />
                    </div>
                </div>
            </div>

            {/* Dynamic Savings Goal Widget */}
            <div className="bg-gradient-to-br from-card to-secondary/20 border border-border rounded-xl p-6 md:p-8 relative overflow-hidden group">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-pink-500/20 text-pink-500 rounded-lg">
                                <PiggyBank size={24} />
                            </div>
                            <div className="flex items-center gap-2">
                                <select
                                    value={activeGoalId}
                                    onChange={(e) => setActiveGoalId(e.target.value)}
                                    className="text-xl font-bold bg-transparent text-foreground border-none focus:ring-0 cursor-pointer min-w-[200px] hover:bg-secondary/20 rounded px-2"
                                >
                                    {financialGoals.length === 0 && <option value="" className="text-foreground bg-card">لا توجد أهداف مالية</option>}
                                    {financialGoals.map(g => (
                                        <option key={g.id} value={g.id} className="text-foreground bg-card">{g.text}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={openEditGoal}
                                    className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
                                    title="تعديل الهدف"
                                >
                                    <Pencil size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-muted-foreground max-w-md">
                                {activeGoal ? activeGoal.description : "أضف هدفاً مالياً في قسم الأهداف لتتبعه هنا."}
                            </p>
                            {monthlyReq !== null && (
                                <p className="text-xs text-blue-500 font-medium bg-blue-500/10 px-2 py-1 rounded inline-block">
                                    المطلوب شهرياً: {monthlyReq.toLocaleString()} {currency}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="text-left">
                        <span className="text-3xl font-black">{currentSaved.toLocaleString()} <span className="text-lg">{currency}</span></span>
                        <span className="text-muted-foreground text-sm font-medium mr-2">/ {activeGoal?.targetAmount?.toLocaleString() || "---"}</span>
                    </div>
                </div>

                <div className="mt-6 h-4 bg-secondary/50 rounded-full overflow-hidden w-full">
                    <motion.div
                        className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentProgress}%` }}
                        transition={{ duration: 1.5, ease: "circOut" }}
                    />
                </div>
            </div>

            {/* Note: I'm skipping the Add Transaction Form Overlay here to fit constraint, but it should be preserved if I don't touch it. 
               Wait, replace_file_content chunks MUST be contiguous. 
               The block I am replacing handles EVERYTHING from return ( line 88 ) to the end of the widget (line 180ish).
               I need to be careful not to delete the Add Transaction Form.
               I will include the Add Transaction Form in my replacement to be safe.
            */}

            {/* Add Transaction Form Overlay */}
            {isAdding && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                    <h3 className="font-bold mb-4">{editingId ? 'تعديل المعاملة' : 'تسجيل معاملة'}</h3>
                    <div className="grid md:grid-cols-4 gap-4">
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">النوع</label>
                            <div className="flex rounded-lg bg-secondary p-1">
                                <button
                                    onClick={() => setType('expense')}
                                    className={cn("flex-1 py-1.5 text-sm font-medium rounded-md transition-all", type === 'expense' ? "bg-red-500/20 text-red-500 shadow-sm" : "text-muted-foreground hover:text-foreground")}
                                >
                                    مصروف
                                </button>
                                <button
                                    onClick={() => setType('income')}
                                    className={cn("flex-1 py-1.5 text-sm font-medium rounded-md transition-all", type === 'income' ? "bg-green-500/20 text-green-500 shadow-sm" : "text-muted-foreground hover:text-foreground")}
                                >
                                    دخل
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">المبلغ ({currency})</label>
                            <input
                                type="number"
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">الفئة</label>
                            <input
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                placeholder={type === 'income' ? "مثال: عمل حر" : "مثال: طعام"}
                            />
                        </div>

                        {type === 'income' && (
                            <>
                                <div>
                                    <label className="text-xs font-medium text-purple-400 block mb-1">تخصيص لهدف</label>
                                    <input
                                        type="number"
                                        className="w-full bg-purple-500/10 border border-purple-500/30 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-purple-500 focus:outline-none"
                                        value={goalAlloc}
                                        onChange={(e) => setGoalAlloc(e.target.value)}
                                        placeholder="المبلغ"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-purple-400 block mb-1">اختر الهدف</label>
                                    <select
                                        className="w-full bg-purple-500/10 border border-purple-500/30 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-purple-500 focus:outline-none text-foreground bg-card"
                                        value={selectedTransactionGoal}
                                        onChange={(e) => setSelectedTransactionGoal(e.target.value)}
                                    >
                                        <option value="">-- اختر هدفاً --</option>
                                        {financialGoals.map(g => (
                                            <option key={g.id} value={g.id}>{g.text}</option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}

                        <div className="md:col-span-4">
                            <label className="text-xs font-medium text-muted-foreground block mb-1">الوصف</label>
                            <input
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={desc}
                                onChange={(e) => setDesc(e.target.value)}
                                placeholder="ملاحظة اختيارية..."
                            />
                        </div>
                    </div>
                    <div className="mt-4 flex justify-end gap-3">
                        <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-sm text-muted-foreground hover:text-foreground">إلغاء</button>
                        <button onClick={handleAddTransaction} className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium">حفظ المعاملة</button>
                    </div>
                </div>
            )}

            {/* Edit Goal Modal */}
            {isEditingGoal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-card w-full max-w-sm rounded-xl border border-border shadow-2xl p-6 space-y-4">
                        <h3 className="font-bold text-lg">تعديل هدف "{activeGoal?.text}"</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground block mb-1">المبلغ المستهدف ({currency})</label>
                                <input
                                    type="number"
                                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:outline-none"
                                    value={editGoalTarget}
                                    onChange={(e) => setEditGoalTarget(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground block mb-1">الموعد النهائي</label>
                                <input
                                    type="date"
                                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary focus:outline-none"
                                    value={editGoalDeadline}
                                    onChange={(e) => setEditGoalDeadline(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setIsEditingGoal(false)} className="flex-1 py-2 rounded-lg border border-border hover:bg-secondary">إلغاء</button>
                            <button onClick={handleUpdateGoal} className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground font-bold">حفظ</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent History */}
            <div>
                <h3 className="font-bold mb-4 text-xl">السجل الأخير</h3>
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-secondary/50 text-muted-foreground font-medium border-b border-border">
                            <tr>
                                <th className="px-6 py-4">التاريخ</th>
                                <th className="px-6 py-4">الوصف</th>
                                <th className="px-6 py-4">الفئة</th>
                                <th className="px-6 py-4 text-left">المبلغ</th>
                                <th className="px-6 py-4 text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {transactions.map(t => (
                                <tr key={t.id} className="group hover:bg-secondary/20 transition-colors">
                                    <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                                        {format(new Date(t.date), 'd MMM yyyy')}
                                    </td>
                                    <td className="px-6 py-4 font-medium">{t.description}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 rounded bg-secondary text-xs uppercase tracking-wide font-semibold text-muted-foreground">
                                            {t.category}
                                        </span>
                                    </td>
                                    <td className={cn(
                                        "px-6 py-4 text-left font-bold",
                                        t.type === 'income' ? "text-green-500" : "text-red-500"
                                    )}>
                                        {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()} {currency}
                                    </td>
                                    <td className="px-6 py-4 flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleEdit(t)}
                                            className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-md transition-colors"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground italic">
                                        لا توجد معاملات حتى الآن. ابدأ بتتبع أموالك.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Financial Wisdom Widget (Simple random tip) */}
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-6 text-center">
                <p className="text-blue-400 font-medium italic">
                    "لا تدخر ما يتبقى بعد الإنفاق، بل أنفق ما يتبقى بعد الادخار." – وارن بافيت
                </p>
            </div>

        </div>
    );
}
