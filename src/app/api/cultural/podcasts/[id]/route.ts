import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    notFoundResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// PUT
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { title, episode, creator, url, status, currentProgress, totalDuration } = body;

        const existing = await (prisma as any).podcast.findUnique({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('البودكاست');

        const podcast = await (prisma as any).podcast.update({
            where: { id },
            data: {
                title,
                episode,
                creator,
                url,
                status,
                currentProgress: currentProgress !== undefined ? Number(currentProgress) : undefined,
                totalDuration: totalDuration !== undefined ? Number(totalDuration) : undefined,
            },
        });

        return NextResponse.json({ podcast });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// DELETE
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await prisma.podcast.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('البودكاست');

        await prisma.podcast.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم حذف البودكاست بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
