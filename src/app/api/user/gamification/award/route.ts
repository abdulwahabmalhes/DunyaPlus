import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateLevel } from '@/lib/gamification';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { amount, reason } = await req.json();
        const userId = (session.user as any).id;

        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                xp: { increment: amount || 10 }
            },
            select: { xp: true }
        });

        // Check if level up occurred
        const newLevel = calculateLevel(user.xp);

        return NextResponse.json({
            success: true,
            xp: user.xp,
            level: newLevel,
            reason
        });
    } catch (error) {
        console.error('Award XP error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
