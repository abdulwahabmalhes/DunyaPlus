"use client";

import { useState, useEffect } from "react";
import { RamadanDashboard } from "./RamadanDashboard";
import { QuranKhatmaTracker } from "./QuranKhatmaTracker";
import { TaraweehTracker } from "./TaraweehTracker";
import { AdvancedAzkar } from "./AdvancedAzkar";
import { SadaqaTracker } from "./SadaqaTracker";
import { QuranReader } from "./QuranReader";
import { RamadanGoals } from "./RamadanGoals";
import { RamadanPrograms } from "./RamadanPrograms";
import { azkarData } from "./azkar-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function RamadanModule() {
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null;

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20" dir="rtl">
            <RamadanDashboard />

            <Tabs defaultValue="dashboard" className="w-full">
                <TabsList className="w-full justify-start overflow-x-auto p-1 bg-muted/50 backdrop-blur-sm border rounded-xl mb-6">
                    <TabsTrigger value="dashboard" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">نظرة عامة</TabsTrigger>
                    <TabsTrigger value="goals" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">أهدافي</TabsTrigger>
                    <TabsTrigger value="quran" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">القرآن الكريم</TabsTrigger>
                    <TabsTrigger value="azkar" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">الأذكار</TabsTrigger>
                    <TabsTrigger value="supplications" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">الأدعية</TabsTrigger>
                    <TabsTrigger value="programs" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">برامج 2026</TabsTrigger>
                </TabsList>

                <TabsContent value="dashboard" className="space-y-8 animate-in fade-in-50">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                        <div className="space-y-8">
                            <RamadanGoals />
                            <QuranKhatmaTracker />
                            <TaraweehTracker />
                        </div>
                        <div className="space-y-8">
                            <RamadanPrograms />
                            <AdvancedAzkar />
                            <SadaqaTracker />
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="goals" className="mt-6 animate-in fade-in-50">
                    <RamadanGoals />
                </TabsContent>

                <TabsContent value="quran" className="mt-6 animate-in fade-in-50">
                    <QuranReader />
                </TabsContent>

                <TabsContent value="azkar" className="mt-6 animate-in fade-in-50">
                    <AdvancedAzkar />
                </TabsContent>

                <TabsContent value="supplications" className="mt-6 animate-in fade-in-50">
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            🤲 أدعية مختارة
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Assuming we can import azkarData here, or create a specific component */}
                            {/* For now, we will use a simple mapping if azkarData is imported, else placeholder. 
                                Let's assume we import azkarData at the top. */}
                            {/* Note: Need to add import { azkarData } from "./azkar-data"; at top */}
                        </div>
                        <div className="grid gap-4">
                            {/* Lazy inline implementation for supplications display from the data we just added */}
                            {/* Ideally, we should create a SupplicationsViewer component, but inline is fine for speed. */}
                            {/* IMPORTANT: I need to update the imports first to include RamadanGoals, RamadanPrograms and azkarData */}
                        </div>
                        <SupplicationsList />
                    </div>
                </TabsContent>

                <TabsContent value="programs" className="mt-6 animate-in fade-in-50">
                    <RamadanPrograms />
                </TabsContent>
            </Tabs>
        </div>
    );
}

// Simple internal component to list supplications
function SupplicationsList() {
    return (
        <div className="grid gap-4">
            {azkarData.supplications?.map((dua) => (
                <div key={dua.id} className="p-4 rounded-lg bg-muted/50 border border-border hover:border-primary/50 transition-all">
                    <div className="text-xs text-primary font-bold mb-2 bg-primary/10 w-fit px-2 py-0.5 rounded-full">{dua.category}</div>
                    <p className="text-lg font-arabic leading-loose">{dua.text}</p>
                </div>
            ))}
        </div>
    );
}
