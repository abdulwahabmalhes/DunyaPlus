import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';
import { startOfYear, endOfYear, subDays, format, isSameDay } from 'date-fns';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const today = new Date();
        const yearStart = startOfYear(today);
        const yearEnd = endOfYear(today);
        const lastWeekStart = subDays(today, 7);

        // Fetch data concurrently
        const [
            worshipLogs,
            financeLogs,
            completedBooks,
            completedCourses,
            notes,
            habitLogs,
            meals,
            weightLogs,
            waterLogs,
            dailyLogs
        ] = await Promise.all([
            (prisma as any).prayerLog.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') } } }),
            (prisma as any).finance.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') } } }),
            (prisma as any).book.findMany({ where: { userId, status: 'completed' } }),
            (prisma as any).education.findMany({ where: { userId, status: 'completed' } }),
            (prisma as any).note.findMany({ where: { userId } }),
            (prisma as any).habitLog.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') }, completed: true } }),
            (prisma as any).meal.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') } } }),
            (prisma as any).weightRecord.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') } } }),
            (prisma as any).waterLog.findMany({ where: { userId, date: { gte: format(yearStart, 'yyyy-MM-dd') } } }),
            (prisma as any).dailyLog.findMany({ where: { userId } })
        ]);

        // Process Activity Map
        const activityMap: Record<string, number> = {};

        const addScore = (date: string, score: number) => {
            // Ensure date is YYYY-MM-DD
            const d = date.includes('T') ? date.split('T')[0] : date;
            activityMap[d] = (activityMap[d] || 0) + score;
        };

        // Calculate Scores
        // Worship: 5 points max per day ideally, simplified here
        worshipLogs.forEach((w: any) => {
            let score = 0;
            if (w.fajr) score++;
            if (w.dhuhr) score++;
            if (w.asr) score++;
            if (w.maghrib) score++;
            if (w.isha) score++;
            addScore(w.date, score);
        });

        financeLogs.forEach((f: any) => addScore(f.date, 1));

        // Books (Use updatedAt as completion date proxy if needed, or today for simplicity if not tracked)
        completedBooks.forEach((b: any) => addScore(format(new Date(b.updatedAt), 'yyyy-MM-dd'), 10));

        // Courses
        completedCourses.forEach((c: any) => addScore(format(new Date(c.updatedAt), 'yyyy-MM-dd'), 10));

        // Notes
        notes.forEach((n: any) => addScore(format(new Date(n.createdAt), 'yyyy-MM-dd'), 1));

        // Habits
        habitLogs.forEach((h: any) => addScore(h.date, 2));

        // Meals
        meals.forEach((m: any) => addScore(m.date, 1));

        // Weight
        weightLogs.forEach((w: any) => addScore(w.date, 1));

        // Water (just simplistic 1 point if logged)
        waterLogs.forEach((w: any) => addScore(w.date, 1));


        // Insights Generation
        const insights: string[] = [];
        const todayStr = format(today, 'yyyy-MM-dd');

        // Worship Insight
        const todayWorship = worshipLogs.find((w: any) => w.date === todayStr);
        let prayersDone = 0;
        if (todayWorship) {
            if (todayWorship.fajr) prayersDone++;
            if (todayWorship.dhuhr) prayersDone++;
            if (todayWorship.asr) prayersDone++;
            if (todayWorship.maghrib) prayersDone++;
            if (todayWorship.isha) prayersDone++;
        }

        if (prayersDone === 5) {
            insights.push("ما شاء الله! حافظت على صلواتك الخمس اليوم. استمر على هذا النور. 🌟");
        } else if (prayersDone === 0) {
            insights.push("لم تسجل أي صلاة اليوم بعد. تذكر أن الصلاة هي عماد الدين، حاول البدء الآن.");
        } else {
            insights.push(`أتممت ${prayersDone} صلوات اليوم. حاول إكمال الباقي لتشعر بالرضا التام.`);
        }

        // Productivity
        const todayScore = activityMap[todayStr] || 0;
        if (todayScore > 10) {
            insights.push("يومك حافل بالإنجازات! استرح قليلاً لتتمكن من المواصلة بنفس العزم.");
        }

        // Mood Calculation
        const logsWithMood = dailyLogs.filter((l: any) => l.moodRating && l.moodRating > 0);
        const averageMood = logsWithMood.length > 0
            ? (logsWithMood.reduce((acc: number, l: any) => acc + l.moodRating, 0) / logsWithMood.length).toFixed(1)
            : "0";

        return NextResponse.json({
            activityMap,
            insights,
            averageMood,
            productivityScore: todayScore // Sending today's score, client can calc average if needed or we calc here
        });

    } catch (error) {
        console.error('Analytics API Error:', error);
        return serverErrorResponse();
    }
}
