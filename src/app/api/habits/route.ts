import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch all habits for the authenticated user
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const includeArchived = searchParams.get('includeArchived') === 'true';

        const habits = await prisma.habit.findMany({
            where: {
                userId,
                ...(includeArchived ? {} : { isArchived: false }),
            },
            include: {
                logs: {
                    orderBy: { date: 'desc' },
                    take: 30, // Last 30 days
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ habits });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create a new habit
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, icon, color, type } = body;

        if (!title) {
            return NextResponse.json(
                { error: 'عنوان العادة مطلوب' },
                { status: 400 }
            );
        }

        const habit = await prisma.habit.create({
            data: {
                userId,
                title,
                icon: icon || null,
                color: color || null,
                type: type || 'good',
                isArchived: false,
            },
        });

        return NextResponse.json({ habit }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
