import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all religious tasks
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const tasks = await (prisma as any).religiousTask.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ tasks });
    } catch (error) {
        console.error('GET Religious Tasks Error:', error);
        return serverErrorResponse();
    }
}

// POST new religious task
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, type, isDaily } = body;

        const task = await (prisma as any).religiousTask.create({
            data: {
                userId,
                title,
                type: type || 'quran',
                isDaily: isDaily !== undefined ? isDaily : true,
            },
        });

        return NextResponse.json({ task });
    } catch (error) {
        console.error('POST Religious Task Error:', error);
        return serverErrorResponse();
    }
}
