"use client";

import { useRamadan } from "@/hooks";
import { useState } from "react";
import { Heart, DollarSign, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SadaqaTracker() {
    const { sadaqas, addSadaqa, deleteSadaqa } = useRamadan();
    const [amount, setAmount] = useState("");
    const [desc, setDesc] = useState("");

    const totalSadaqa = sadaqas.reduce((sum, s) => sum + s.amount, 0);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount) return;

        await addSadaqa({
            amount: parseFloat(amount),
            description: desc || "صدقة يومية",
            type: "sadaqa",
            currency: "AED",
            date: new Date().toISOString().split('T')[0]
        });

        setAmount("");
        setDesc("");
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Heart className="text-rose-500 fill-rose-500" />
                    الصدقات والزكاة
                </h3>
                <div className="bg-rose-500/10 text-rose-600 px-4 py-2 rounded-lg font-bold font-mono">
                    {totalSadaqa.toLocaleString()} AED
                </div>
            </div>

            <form onSubmit={handleAdd} className="flex gap-3 mb-8">
                <div className="flex-1">
                    <input
                        type="number"
                        placeholder="المبلغ"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                    />
                </div>
                <div className="flex-[2]">
                    <input
                        type="text"
                        placeholder="ملاحظة (اختياري)"
                        value={desc}
                        onChange={e => setDesc(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                    />
                </div>
                <button className="bg-rose-500 hover:bg-rose-600 text-white px-6 rounded-lg font-medium transition-colors">
                    تسجيل
                </button>
            </form>

            <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                {sadaqas.length === 0 && (
                    <div className="text-center text-muted-foreground py-8 border border-dashed border-border rounded-lg">
                        لا يوجد صدقات مسجلة بعد. "تصدّقوا ولو بشق تمرة"
                    </div>
                )}
                {sadaqas.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50 group">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-500 font-bold border">
                                🤲
                            </div>
                            <div>
                                <div className="font-bold">{s.amount} {s.currency}</div>
                                <div className="text-xs text-muted-foreground">{s.description} • {s.date}</div>
                            </div>
                        </div>
                        <button
                            onClick={() => deleteSadaqa(s.id)}
                            className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
