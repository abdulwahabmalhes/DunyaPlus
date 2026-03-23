import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch all tasks for the authenticated user
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date'); // Optional filter by date

        const tasks = await prisma.task.findMany({
            where: {
                userId,
                ...(date && { date }),
            },
            orderBy: [
                { date: 'desc' },
                { priority: 'desc' },
            ],
        });

        return NextResponse.json({ tasks });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create a new task
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, description, date, priority, category } = body;

        if (!title || !date) {
            return NextResponse.json(
                { error: 'العنوان والتاريخ مطلوبان' },
                { status: 400 }
            );
        }

        const task = await prisma.task.create({
            data: {
                userId,
                title,
                description: description || null,
                date,
                priority: priority || 'medium',
                category: category || null,
                completed: false,
            },
        });

        return NextResponse.json({ task }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
