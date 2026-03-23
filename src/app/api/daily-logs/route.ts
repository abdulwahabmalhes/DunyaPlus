import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all daily logs
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const logs = await prisma.dailyLog.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ logs });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - create or update log (upsert)
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { date, achievements, notes, moodRating } = body;

        if (!date) {
            return NextResponse.json({ error: 'التاريخ مطلوب' }, { status: 400 });
        }

        // Find existing log for this date
        const existingLog = await prisma.dailyLog.findFirst({
            where: { userId, date }
        });

        let log;
        if (existingLog) {
            // Update existing
            log = await prisma.dailyLog.update({
                where: { id: existingLog.id },
                data: {
                    achievements: achievements !== undefined ? achievements : existingLog.achievements,
                    notes: notes !== undefined ? notes : existingLog.notes,
                    moodRating: moodRating !== undefined ? moodRating : existingLog.moodRating,
                },
            });
        } else {
            // Create new
            log = await prisma.dailyLog.create({
                data: {
                    userId,
                    date,
                    achievements: achievements || null,
                    notes: notes || null,
                    moodRating: moodRating || null,
                },
            });
        }

        return NextResponse.json({ log }, { status: existingLog ? 200 : 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}


