"use client";

import { Lightbulb, Quote } from "lucide-react";
import { useState, useEffect } from "react";

const quotes = [
    "الطريقة الوحيدة للقيام بعمل عظيم هي أن تحب ما تفعله.",
    "وقتك محدود، فلا تضيعه في عيش حياة شخص آخر.",
    "الانضباط هو الاختيار بين ما تريده الآن وما تريده أكثر.",
    "العادات الذرية تتضاعف لتنتج نتائج هائلة.",
    "النجاح ليس نهائياً، والفشل ليس قاتلاً: الشجاعة للاستمرار هي ما يهم."
];

const tips = [
    { category: "الذكاء الاصطناعي", text: "استخدم 'سلسلة الأفكار' في التلقين لتحسين التفكير المعقد في النماذج اللغوية." },
    { category: "التسويق", text: "بع التحول والتغيير، لا المنتج فقط (المنافع مقابل الميزات)." },
    { category: "الإنتاجية", text: "قاعدة الدقيقتين: إذا كان الأمر يستغرق أقل من دقيقتين، فافعله الآن." },
    { category: "الأعمال", text: "التدفق النقدي هو الواقع. الربح هو مجرد نظرية." }
];

export function DailyMotivation() {
    // Simple rotation based on day of year
    const [dayOfYear, setDayOfYear] = useState(0);

    useEffect(() => {
        const today = new Date();
        const doy = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
        setDayOfYear(doy);
    }, []);

    const quote = quotes[dayOfYear % quotes.length];
    const tip = tips[dayOfYear % tips.length];

    if (!dayOfYear) return null; // or a skeleton

    return (
        <div className="grid gap-4 md:grid-cols-2" dir="rtl">
            <div className="p-6 rounded-xl border border-border bg-gradient-to-br from-card to-card/50 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Quote size={64} />
                </div>
                <h3 className="font-semibold text-primary mb-2 flex items-center gap-2">
                    <Quote size={16} /> حكمة اليوم
                </h3>
                <p className="text-lg font-medium italic text-foreground/90 leading-relaxed font-arabic">
                    "{quote}"
                </p>
            </div>

            <div className="p-6 rounded-xl border border-border bg-gradient-to-br from-card to-card/50 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Lightbulb size={64} />
                </div>
                <h3 className="font-semibold text-blue-500 mb-2 flex items-center gap-2">
                    <Lightbulb size={16} /> معلومة اليوم: {tip.category}
                </h3>
                <p className="text-md text-muted-foreground font-arabic">
                    {tip.text}
                </p>
            </div>
        </div>
    );
}
