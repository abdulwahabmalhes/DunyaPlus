"use client";

import { useState } from "react";
import { Plus, Trash2, Tv, Video, Clock, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

type Program = {
    id: string;
    name: string;
    channel: string;
    time: string;
    type: 'tv' | 'youtube';
    notes?: string;
};

export function RamadanPrograms() {
    const [programs, setPrograms] = useState<Program[]>([
        { id: '1', name: 'برنامج ديني مقترح', channel: 'MBC', time: '18:00', type: 'tv', notes: 'يستحق المتابعة' },
        { id: '2', name: 'سلسلة يوتيوب', channel: 'قناة اليوتيوب', time: '22:00', type: 'youtube', notes: 'يومياً بعد التراويح' },
    ]);

    const [isAdding, setIsAdding] = useState(false);
    const [newProgram, setNewProgram] = useState<Partial<Program>>({});

    const handleAdd = () => {
        if (!newProgram.name || !newProgram.channel) return;

        const program: Program = {
            id: Date.now().toString(),
            name: newProgram.name,
            channel: newProgram.channel,
            time: newProgram.time || '00:00',
            type: (newProgram.type as 'tv' | 'youtube') || 'tv',
            notes: newProgram.notes || '',
        };

        setPrograms([...programs, program]);
        setIsAdding(false);
        setNewProgram({});
    };

    const handleDelete = (id: string) => {
        setPrograms(programs.filter(p => p.id !== id));
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Tv className="text-primary" />
                    برامج رمضان 2026
                </h3>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors"
                >
                    <Plus size={16} />
                    إضافة برنامج
                </button>
            </div>

            {isAdding && (
                <div className="mb-6 p-4 bg-muted/50 rounded-lg border border-border animate-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                            placeholder="اسم البرنامج"
                            className="bg-background border border-border rounded-md px-3 py-2 text-sm"
                            value={newProgram.name || ''}
                            onChange={e => setNewProgram({ ...newProgram, name: e.target.value })}
                        />
                        <input
                            placeholder="القناة / المنصة"
                            className="bg-background border border-border rounded-md px-3 py-2 text-sm"
                            value={newProgram.channel || ''}
                            onChange={e => setNewProgram({ ...newProgram, channel: e.target.value })}
                        />
                        <input
                            type="time"
                            className="bg-background border border-border rounded-md px-3 py-2 text-sm"
                            value={newProgram.time || ''}
                            onChange={e => setNewProgram({ ...newProgram, time: e.target.value })}
                        />
                        <select
                            className="bg-background border border-border rounded-md px-3 py-2 text-sm"
                            value={newProgram.type || 'tv'}
                            onChange={e => setNewProgram({ ...newProgram, type: e.target.value as 'tv' | 'youtube' })}
                        >
                            <option value="tv">تلفزيون</option>
                            <option value="youtube">يوتيوب / أونلاين</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={() => setIsAdding(false)}
                            className="text-sm text-muted-foreground hover:text-foreground px-3 py-2"
                        >
                            إلغاء
                        </button>
                        <button
                            onClick={handleAdd}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-bold"
                        >
                            حفظ
                        </button>
                    </div>
                </div>
            )}

            <div className="space-y-3">
                {programs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        لا يوجد برامج في القائمة
                    </div>
                ) : (
                    programs.map(program => (
                        <div key={program.id} className="flex items-center justify-between p-4 bg-background border border-border/50 rounded-lg hover:border-primary/50 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center",
                                    program.type === 'tv' ? "bg-blue-500/10 text-blue-500" : "bg-red-500/10 text-red-500"
                                )}>
                                    {program.type === 'tv' ? <Tv size={20} /> : <Video size={20} />}
                                </div>
                                <div>
                                    <div className="font-bold text-base">{program.name}</div>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                        <span className="bg-muted px-1.5 py-0.5 rounded flex items-center gap-1">
                                            {program.channel}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} />
                                            {program.time}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(program.id)}
                                className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 transition-all"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
