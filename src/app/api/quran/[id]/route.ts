import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update surah progress
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { memorizedVerses, status, lastRevisionDate } = body;

        const existing = await (prisma as any).quranProgress.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('السورة');

        const progress = await (prisma as any).quranProgress.update({
            where: { id },
            data: {
                memorizedVerses,
                status,
                lastRevisionDate
            },
        });

        return NextResponse.json({ progress });
    } catch (error) {
        console.error('PUT Quran Progress Error:', error);
        return serverErrorResponse();
    }
}

// DELETE single surah
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).quranProgress.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('السورة');

        await (prisma as any).quranProgress.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE Quran Progress Error:', error);
        return serverErrorResponse();
    }
}
