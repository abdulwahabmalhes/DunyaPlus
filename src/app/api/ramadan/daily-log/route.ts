import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const day = searchParams.get('day');
    const date = searchParams.get('date');

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (day) {
            const log = await prisma.ramadanDailyLog.findUnique({
                where: {
                    userId_ramadanDay: {
                        userId: user.id,
                        ramadanDay: parseInt(day),
                    },
                },
            });
            return NextResponse.json({ log });
        }

        if (date) {
            const log = await prisma.ramadanDailyLog.findFirst({
                where: {
                    userId: user.id,
                    date: date,
                },
            });
            return NextResponse.json({ log });
        }

        const logs = await prisma.ramadanDailyLog.findMany({
            where: { userId: user.id },
            orderBy: { ramadanDay: 'asc' },
        });

        return NextResponse.json({ logs });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { ramadanDay, date, ...data } = body;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const log = await prisma.ramadanDailyLog.upsert({
            where: {
                userId_ramadanDay: {
                    userId: user.id,
                    ramadanDay: parseInt(ramadanDay),
                },
            },
            create: {
                userId: user.id,
                ramadanDay: parseInt(ramadanDay),
                date,
                ...data,
            },
            update: {
                ...data,
            },
        });

        return NextResponse.json({ log });
    } catch (error) {
        console.error("Ramadan log error:", error);
        return NextResponse.json({ error: 'Failed to save log' }, { status: 500 });
    }
}
