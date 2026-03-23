import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const podcasts = await (prisma as any).podcast.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
        });

        return NextResponse.json({ podcasts });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, episode, creator, url, status, currentProgress, totalDuration } = body;

        if (!title || !episode) {
            return NextResponse.json(
                { error: 'العنوان والحلقة مطلوبان' },
                { status: 400 }
            );
        }

        const podcast = await (prisma as any).podcast.create({
            data: {
                userId,
                title,
                episode,
                creator: creator || null,
                url: url || null,
                status: status || 'listening',
                currentProgress: Number(currentProgress) || 0,
                totalDuration: Number(totalDuration) || 0,
            },
        });

        return NextResponse.json({ podcast }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
