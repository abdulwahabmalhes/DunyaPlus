import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch work tasks for the authenticated user
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');
        const limit = parseInt(searchParams.get('limit') || '50');

        const workTasks = await prisma.workTask.findMany({
            where: {
                userId,
                ...(date ? { date } : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });

        return NextResponse.json({ workTasks });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create a new work task
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, companyName, date, isCompleted, durationMinutes, notes } = body;

        if (!title || !companyName) {
            return NextResponse.json(
                { error: 'العنوان واسم الشركة مطلوبان' },
                { status: 400 }
            );
        }

        const workTask = await prisma.workTask.create({
            data: {
                userId,
                title,
                companyName,
                date: date || new Date().toISOString().split('T')[0],
                isCompleted: isCompleted || false,
                durationMinutes: durationMinutes || null,
                notes: notes || null,
            },
        });

        return NextResponse.json({ workTask }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
