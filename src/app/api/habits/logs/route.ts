import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch habit logs
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const habitId = searchParams.get('habitId');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const logs = await prisma.habitLog.findMany({
            where: {
                userId,
                ...(habitId && { habitId }),
                ...(startDate && endDate && {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                }),
            },
            include: {
                habit: true,
            },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ logs });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create or update a habit log
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { habitId, date, completed } = body;

        if (!habitId || !date) {
            return NextResponse.json(
                { error: 'معرّف العادة والتاريخ مطلوبان' },
                { status: 400 }
            );
        }

        // Verify habit belongs to user
        const habit = await prisma.habit.findFirst({
            where: { id: habitId, userId },
        });

        if (!habit) {
            return NextResponse.json(
                { error: 'العادة غير موجودة' },
                { status: 404 }
            );
        }

        // Check if log already exists
        const existingLog = await prisma.habitLog.findFirst({
            where: { habitId, date, userId },
        });

        let log;
        if (existingLog) {
            // Update existing log
            log = await prisma.habitLog.update({
                where: { id: existingLog.id },
                data: { completed: completed ?? true },
            });
        } else {
            // Create new log
            log = await prisma.habitLog.create({
                data: {
                    userId,
                    habitId,
                    date,
                    completed: completed ?? true,
                },
            });
        }

        return NextResponse.json({ log }, { status: existingLog ? 200 : 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
