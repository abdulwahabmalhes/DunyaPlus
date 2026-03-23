"use client";

import { useEffect, useState } from "react";
import { DailyFocusWidget } from "@/components/modules/dashboard/DailyFocusWidget";
import { TimeRemainingWidget } from "@/components/modules/dashboard/TimeRemainingWidget";
import { DailyOverview } from "@/components/modules/dashboard/DailyOverview";
import { InfoAndCareerWidget } from "@/components/modules/dashboard/InfoAndCareerWidget";
import { AchievementHistory } from "@/components/modules/dashboard/AchievementHistory";
import { DashboardSummary } from "@/components/modules/dashboard/DashboardSummary";
import { DashboardCharts } from "@/components/modules/dashboard/DashboardCharts";
import { InsightCards } from "@/components/modules/dashboard/InsightCards";
import RamadanModule from "@/components/modules/ramadan/RamadanModule";
import { useSettings } from "@/hooks";

export default function Home() {
  const [isRamadan, setIsRamadan] = useState(false);
  const { settings } = useSettings();

  useEffect(() => {
    // 1. Ramadan mode is ONLY enabled if explicitly set to true in settings
    if (settings?.ramadanModeEnabled === true) {
      setIsRamadan(true);
    } else {
      setIsRamadan(false);
    }
  }, [settings]);

  if (isRamadan) {
    return (
      <div className="container mx-auto py-8 px-4" dir="rtl">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold font-arabic text-primary">لوحة تحكم رمضان 🌙</h1>
          <button
            onClick={() => setIsRamadan(false)}
            className="text-sm text-muted-foreground hover:text-primary underline"
          >
            العودة للوحة الرئيسية
          </button>
        </div>
        <RamadanModule />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-10" dir="rtl">

      {/* 0. High Level Insights */}
      <InsightCards />

      {/* 1. Daily Focus & Greetings (New Hero Section) */}
      <DailyFocusWidget />

      {/* 2. Charts Row (Visual Impact) */}
      <DashboardCharts />

      {/* 3. Main Split: Daily Overview & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-auto lg:h-[600px]">
        <div className="lg:col-span-2 h-full">
          <DailyOverview />
        </div>
        <div className="lg:col-span-1 h-full">
          <InfoAndCareerWidget />
        </div>
      </div>

      {/* 4. Summaries Row (Finance, Health, Cultural) */}
      <div>
        <h2 className="text-xl font-bold mb-4 px-2 tracking-tight">النظرة الشاملة</h2>
        <DashboardSummary />
      </div>

      {/* 5. Achievement History (3 Days) */}
      <div className="pt-4 border-t border-border">
        <h2 className="text-xl font-bold mb-4 px-2 tracking-tight">سجل الإنجازات</h2>
        <AchievementHistory />
      </div>

    </div>
  );
}
