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

        const videos = await (prisma as any).youTubeVideo.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ videos });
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
        const { title, channel, url, status, addedAt } = body;

        if (!title || !url) {
            return NextResponse.json(
                { error: 'العنوان والرابط مطلوبان' },
                { status: 400 }
            );
        }

        const video = await (prisma as any).youTubeVideo.create({
            data: {
                userId,
                title,
                channel: channel || null,
                url: url || null,
                status: status || 'to_watch',
                addedAt: addedAt || new Date().toISOString(),
            },
        });

        return NextResponse.json({ video }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
