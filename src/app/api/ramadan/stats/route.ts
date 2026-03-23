import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const dailyLogs = await prisma.ramadanDailyLog.findMany({
            where: { userId: user.id },
            select: {
                ramadanDay: true,
                taraweeh: true,
                qiyam: true,
                quranPages: true,
                morningAzkar: true,
                eveningAzkar: true,
                preFtarDua: true,
                tasbihCount: true,
                waterCups: true,
            },
        });

        const sadaqas = await prisma.ramadanSadaqa.findMany({
            where: { userId: user.id },
            select: { amount: true, type: true },
        });

        const goals = await prisma.ramadanGoal.findMany({
            where: { userId: user.id },
        });

        // 1. Calculate Score (Simple gamification)
        // Taraweeh = 10pts, Qiyam = 15pts, Azkar = 5pts each, Quran Page = 1pt
        let totalScore = 0;
        let totalPages = 0;
        let totalTaraweeh = 0;
        let totalQiyam = 0;
        let daysLogged = dailyLogs.length;

        dailyLogs.forEach(log => {
            if (log.taraweeh) { totalScore += 10; totalTaraweeh++; }
            if (log.qiyam) { totalScore += 15; totalQiyam++; }
            if (log.morningAzkar) totalScore += 5;
            if (log.eveningAzkar) totalScore += 5;
            if (log.preFtarDua) totalScore += 5;

            totalScore += log.quranPages; // 1 pt per page
            totalScore += Math.floor(log.tasbihCount / 100); // 1 pt per 100 tasbih
            totalPages += log.quranPages;
        });

        // 2. Financial Stats
        const totalSadaqa = sadaqas.reduce((sum, s) => sum + s.amount, 0);

        // 3. Goals Progress
        const completedGoals = goals.filter(g => g.isCompleted).length;

        return NextResponse.json({
            stats: {
                totalScore,
                totalPages,
                totalTaraweeh,
                totalQiyam,
                totalSadaqa,
                daysLogged,
                completedGoals,
                totalGoals: goals.length,
            }
        });

    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
