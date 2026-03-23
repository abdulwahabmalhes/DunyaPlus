import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all events
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        // @ts-ignore
        const events = await (prisma as any).event.findMany({
            where: { userId },
            orderBy: { start: 'asc' },
        });

        return NextResponse.json({ events });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - create new event
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, start, end, description, type, status } = body;

        // @ts-ignore
        const event = await (prisma as any).event.create({
            data: {
                userId,
                title,
                start,
                end,
                description: description || null,
                type: type || 'meeting',
                status: status || 'scheduled',
            },
        });

        return NextResponse.json({ event }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
