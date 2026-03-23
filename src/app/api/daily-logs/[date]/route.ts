import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET
export async function GET(request: Request, { params }: { params: Promise<{ date: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { date } = await params;

        const log = await prisma.dailyLog.findFirst({ where: { userId, date } });
        if (!log) return notFoundResponse('اليومية');

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// PUT
export async function PUT(request: Request, { params }: { params: Promise<{ date: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { date } = await params;
        const body = await request.json();

        const log = await (prisma as any).dailyLog.upsert({
            where: { userId_date: { userId, date } },
            update: {
                ...(body.achievements !== undefined && { achievements: body.achievements }),
                ...(body.notes !== undefined && { notes: body.notes }),
                ...(body.moodRating !== undefined && { moodRating: body.moodRating }),
                ...(body.waterIntake !== undefined && { waterIntake: body.waterIntake }),
            },
            create: {
                userId,
                date,
                achievements: body.achievements || "",
                notes: body.notes || "",
                moodRating: body.moodRating || 3,
                waterIntake: body.waterIntake || 0,
            },
        });

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
