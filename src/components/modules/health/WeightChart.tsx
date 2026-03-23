"use client";

import { useEffect, useState } from "react";

import { useHealth, type WeightRecord } from "@/hooks";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";

export function WeightChart() {
    const { weights: records, loading } = useHealth();

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted || loading || !records || records.length < 2) {
        return (
            <div className="h-64 flex items-center justify-center border border-border rounded-xl bg-secondary/20 text-muted-foreground">
                سجل وزنين على الأقل لرؤية الرسم البياني.
            </div>
        );
    }

    // Calculate Chart Dimensions
    const weights = records.map((r: WeightRecord) => r.weight);
    const minWeight = Math.min(...weights) - 1;
    const maxWeight = Math.max(...weights) + 1;
    const height = 200;
    const width = 600; // Viewbox width

    const normalizeY = (weight: number) => {
        return height - ((weight - minWeight) / (maxWeight - minWeight)) * height;
    };

    const points = records.map((r: WeightRecord, i: number) => {
        const x = (i / (records.length - 1)) * width;
        const y = normalizeY(r.weight);
        return `${x},${y}`;
    }).join(" ");

    // Create area path (close the loop)
    const areaPath = `${points} ${width},${height} 0,${height}`;

    return (
        <div className="w-full bg-card border border-border rounded-xl p-6 overflow-hidden" dir="rtl">
            <h3 className="font-bold text-lg mb-4">اتجاه الوزن (آخر 30 سجل)</h3>
            <div className="relative h-[250px] w-full">
                {/* Y-Axis Labels */}
                <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between text-xs text-muted-foreground h-[200px]">
                    <span>{maxWeight.toFixed(1)}kg</span>
                    <span>{minWeight.toFixed(1)}kg</span>
                </div>

                {/* Chart SVG */}
                <div className="mr-10 h-[220px]">
                    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                        {/* Horizontal Grid Lines */}
                        <line x1="0" y1="0" x2={width} y2="0" stroke="currentColor" className="text-border" strokeDasharray="3 3" />
                        <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="currentColor" className="text-border" strokeDasharray="3 3" />
                        <line x1="0" y1={height} x2={width} y2={height} stroke="currentColor" className="text-border" strokeDasharray="3 3" />

                        {/* Gradient Definition */}
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="rgb(34, 197, 94)" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="rgb(34, 197, 94)" stopOpacity="0" />
                            </linearGradient>
                        </defs>

                        {/* Area Fill */}
                        <motion.path
                            d={`M ${points.split(" ")[0]} L ${areaPath}`}
                            fill="url(#chartGradient)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                        />

                        {/* Line Path */}
                        <motion.polyline
                            fill="none"
                            stroke="rgb(34, 197, 94)"
                            strokeWidth="3"
                            points={points}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1, ease: "easeInOut" }}
                        />

                        {/* Data Points */}
                        {records.map((r: WeightRecord, i: number) => {
                            const x = (i / (records.length - 1)) * width;
                            const y = normalizeY(r.weight);
                            return (
                                <circle
                                    key={r.id}
                                    cx={x}
                                    cy={y}
                                    r="4"
                                    className="fill-background stroke-green-500 hover:r-6 transition-all cursor-pointer"
                                    strokeWidth="2"
                                >
                                    <title>{r.weight}kg في {format(parseISO(r.date), 'd MMM')}</title>
                                </circle>
                            );
                        })}
                    </svg>
                </div>

                {/* X-Axis Date Labels */}
                <div className="flex justify-between text-xs text-muted-foreground mr-10 mt-2">
                    <span>{format(parseISO(records[0].date), 'd MMM')}</span>
                    <span>{format(parseISO(records[records.length - 1].date), 'd MMM')}</span>
                </div>
            </div>
        </div>
    );
}
