import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET work sessions
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50;

        const sessions = await (prisma as any).workSession.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
            take: limit,
        });

        return NextResponse.json({ sessions });
    } catch (error) {
        console.error('GET WorkSessions Error:', error);
        return serverErrorResponse();
    }
}

// POST new work session
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { description, date, startTime, durationMinutes } = body;

        if (!description || !date || !durationMinutes) {
            return NextResponse.json({ error: 'البيانات ناقصة' }, { status: 400 });
        }

        const session = await (prisma as any).workSession.create({
            data: {
                userId,
                description,
                date,
                startTime,
                durationMinutes: Number(durationMinutes),
            },
        });

        return NextResponse.json({ session });
    } catch (error) {
        console.error('POST WorkSession Error:', error);
        return serverErrorResponse();
    }
}
