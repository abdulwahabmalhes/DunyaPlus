"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { Briefcase, Info, Lightbulb } from "lucide-react";

const FACTS = [
    "النملة يمكنها حمل وزن يفوق وزنها بـ 50 مرة.",
    "العسل هو الطعام الوحيد الذي لا يفسد.",
    "قلب الجمبري يقع في رأسه.",
    "الماء الساخن يتجمد أسرع من الماء البارد.",
    "الكرسي الكهربائي اخترعه طبيب أسنان.",
    "الأخطبوط لديه ثلاثة قلوب.",
    "عين النعامة أكبر من دماغها."
];

export function InfoAndCareerWidget() {
    const projects = useLiveQuery(() => db.projects.where('status').equals('active').toArray()) || [];
    const completedProjects = useLiveQuery(() => db.projects.where('status').equals('completed').toArray()) || [];

    // Simple random info
    const randomFact = FACTS[Math.floor(Math.random() * FACTS.length)];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {/* Did You Know */}
            <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-5 rounded-2xl flex flex-col justify-center relative overflow-hidden">
                <Lightbulb className="absolute top-[-10px] left-[-10px] text-indigo-500/10" size={100} />
                <h4 className="flex items-center gap-2 font-bold mb-2 text-indigo-400">
                    <Info size={18} /> هل تعلم؟
                </h4>
                <p className="text-lg font-medium leading-relaxed">
                    {randomFact}
                </p>
            </div>

            {/* Career Stats */}
            <div className="bg-card border border-border p-5 rounded-2xl flex flex-col">
                <h4 className="flex items-center gap-2 font-bold mb-4 text-primary">
                    <Briefcase size={18} /> ملخص العمل
                </h4>

                <div className="flex-1 grid grid-cols-2 gap-3">
                    <div className="bg-secondary/50 rounded-xl p-3 flex flex-col justify-center items-center text-center">
                        <span className="text-3xl font-black text-foreground">{projects.length}</span>
                        <span className="text-xs text-muted-foreground mt-1">مشاريع نشطة</span>
                    </div>
                    <div className="bg-secondary/50 rounded-xl p-3 flex flex-col justify-center items-center text-center">
                        <span className="text-3xl font-black text-green-500">{completedProjects.length}</span>
                        <span className="text-xs text-muted-foreground mt-1">مكتملة</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
