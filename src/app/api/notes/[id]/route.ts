import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { title, content, tags, isPinned } = body;

        const existing = await (prisma as any).note.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('الملاحظة');

        const note = await (prisma as any).note.update({
            where: { id },
            data: {
                title,
                content,
                tags,
                isPinned,
            },
        });

        return NextResponse.json({ note });
    } catch (error) {
        console.error('PUT Note Error:', error);
        return serverErrorResponse();
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).note.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('الملاحظة');

        await (prisma as any).note.delete({ where: { id } });

        return NextResponse.json({ message: 'تم حذف الملاحظة بنجاح' });
    } catch (error) {
        console.error('DELETE Note Error:', error);
        return serverErrorResponse();
    }
}
