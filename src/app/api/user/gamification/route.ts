import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateLevel, getLevelProgress, getLevelTitle } from '@/lib/gamification';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: (session.user as any).id },
            select: { xp: true, level: true, createdAt: true }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const xp = user.xp || 0;
        const currentLevel = calculateLevel(xp);
        const progress = getLevelProgress(xp);
        const title = getLevelTitle(currentLevel);

        // Calculate Days in Journey
        const startDate = new Date(user.createdAt);
        const diffTime = Math.abs(new Date().getTime() - startDate.getTime());
        const dayCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Sync level if database level is outdated (lazy update)
        if (user.level !== currentLevel) {
            await prisma.user.update({
                where: { id: (session.user as any).id },
                data: { level: currentLevel }
            });
        }

        return NextResponse.json({
            xp,
            level: currentLevel,
            progress,
            title,
            dayCount: dayCount || 1
        });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
