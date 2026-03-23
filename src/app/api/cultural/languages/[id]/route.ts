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
        const { date, language, activity, duration } = body;

        const existing = await (prisma as any).languageLog.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('سجل اللغة');

        const log = await (prisma as any).languageLog.update({
            where: { id },
            data: {
                date,
                language,
                activity,
                duration: duration !== undefined ? Number(duration) : undefined,
            },
        });

        return NextResponse.json({ log });
    } catch (error) {
        console.error('PUT LanguageLog Error:', error);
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

        const existing = await (prisma as any).languageLog.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('سجل اللغة');

        await (prisma as any).languageLog.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE LanguageLog Error:', error);
        return serverErrorResponse();
    }
}
