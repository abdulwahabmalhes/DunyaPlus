import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { title, author, format, coverUrl, link, status, currentProgress, totalProgress } = body;

        const existing = await (prisma as any).book.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('الكتاب');

        const book = await (prisma as any).book.update({
            where: { id },
            data: {
                title,
                author,
                format,
                coverUrl,
                link,
                status,
                currentProgress: currentProgress !== undefined ? Number(currentProgress) : undefined,
                totalProgress: totalProgress !== undefined ? Number(totalProgress) : undefined,
            },
        });

        return NextResponse.json({ book });
    } catch (error) {
        console.error('PUT Book Error:', error);
        return serverErrorResponse();
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).book.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('الكتاب');

        await (prisma as any).book.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE Book Error:', error);
        return serverErrorResponse();
    }
}
