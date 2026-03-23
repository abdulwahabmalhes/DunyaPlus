import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfWeek, subDays, format } from 'date-fns';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = (session.user as any).id;
        const today = new Date();
        const todayStr = format(today, 'yyyy-MM-dd');

        // 1. Finance Insights (Savings this month)
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const financeTransactions = await prisma.finance.findMany({
            where: {
                userId,
                date: {
                    gte: startOfMonth.toISOString().split('T')[0]
                }
            }
        });

        const savings = financeTransactions.reduce((acc: number, t: any) => {
            return t.type === 'income' ? acc + t.amount : acc - t.amount;
        }, 0);

        // 2. Religious Insights (Prayer rate last 7 days)
        const sevenDaysAgo = subDays(today, 7);
        const prayerLogs = await prisma.prayerLog.findMany({
            where: {
                userId,
                date: {
                    gte: sevenDaysAgo.toISOString().split('T')[0]
                }
            }
        });

        const completedPrayers = prayerLogs.reduce((acc: number, log: any) => {
            const count = [log.fajr, log.dhuhr, log.asr, log.maghrib, log.isha].filter(p => p).length;
            return acc + count;
        }, 0);
        const prayerPercentage = Math.round((completedPrayers / (7 * 5)) * 100);

        // 3. Health Insights (Weight trend)
        const latestWeights = await prisma.weightRecord.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
            take: 2
        });

        const currentWeight = latestWeights[0]?.weight || 0;
        const prevWeight = latestWeights[1]?.weight || currentWeight;
        const weightDiff = (currentWeight - prevWeight).toFixed(1);

        // 4. Tasks Insights (Today's completion)
        const todayTasks = await prisma.task.findMany({
            where: {
                userId,
                date: todayStr
            }
        });
        const completedTasks = todayTasks.filter(t => t.completed).length;
        const totalTasks = todayTasks.length;

        return NextResponse.json({
            finance: {
                value: `${savings.toLocaleString()} د.إ`,
                status: savings >= 0 ? 'good' : 'warning',
                trend: { value: `${savings >= 0 ? '+' : ''}${savings}`, isPositive: savings >= 0 }
            },
            religious: {
                value: `${prayerPercentage}%`,
                status: prayerPercentage >= 80 ? 'good' : prayerPercentage >= 50 ? 'neutral' : 'warning'
            },
            health: {
                value: `${currentWeight} kg`,
                status: 'neutral',
                trend: { value: `${weightDiff}kg`, isPositive: parseFloat(weightDiff) <= 0 }
            },
            tasks: {
                value: `${completedTasks}/${totalTasks}`,
                status: totalTasks === 0 ? 'neutral' : (completedTasks / totalTasks) >= 0.8 ? 'good' : 'warning'
            }
        });
    } catch (error) {
        console.error('Insights aggregation error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
