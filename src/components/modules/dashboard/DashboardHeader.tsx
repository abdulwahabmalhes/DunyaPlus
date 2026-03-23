"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import { Quote } from "lucide-react";

const QUOTES = [
    "لا تؤجل عمل اليوم إلى الغد.",
    "النجاح هو حصيلة مجهودات صغيرة تتكرر كل يوم.",
    "إن الله لا يضيع أجر من أحسن عملاً.",
    "الوقت كالسيف إن لم تقطعه قطعك.",
    "ابدأ حيث أنت، استخدم ما لديك، افعل ما تستطيع.",
    "المستقبل ملك لمن يؤمن بجمال أحلامه.",
    "لا تنتظر الفرصة، بل اصنعها."
];

import { useSettings } from "@/context/SettingsContext";

export function DashboardHeader() {
    const [quote, setQuote] = useState("");
    const [date, setDate] = useState(new Date());

    const { userName } = useSettings();

    useEffect(() => {
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }, []);

    return (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-gradient-to-l from-primary/10 to-transparent p-6 rounded-2xl border border-primary/20">
            <div>
                <h1 className="text-3xl font-black mb-2">أهلاً بك، {userName} 👋</h1>
                <div className="flex items-center gap-2 text-muted-foreground group">
                    <Quote size={16} className="text-primary group-hover:scale-110 transition-transform" />
                    <p className="italic font-medium">{quote}</p>
                </div>
            </div>

            <div className="text-left font-mono text-sm md:text-base bg-card/50 p-3 rounded-xl border border-border">
                <div className="text-primary font-bold text-lg">
                    {format(date, "EEEE, d MMMM yyyy", { locale: arSA })}
                </div>
                <div className="text-muted-foreground">
                    {format(date, "hh:mm a")}
                </div>
            </div>
        </div>
    );
}
