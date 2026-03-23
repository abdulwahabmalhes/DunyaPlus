import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { id } = await params;
        const body = await request.json();
        const { title, channel, url, status } = body;

        const existing = await (prisma as any).youTubeVideo.findUnique({ where: { id, userId } });
        if (!existing) return notFoundResponse('الفيديو');

        const youtube = await (prisma as any).youTubeVideo.update({
            where: { id },
            data: {
                title,
                channel,
                url,
                status,
            },
        });

        return NextResponse.json({ youtube });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// DELETE
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { id } = await params;

        const existing = await prisma.youTubeVideo.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('الفيديو');

        await prisma.youTubeVideo.delete({ where: { id } });
        return NextResponse.json({ message: 'تم حذف الفيديو بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
