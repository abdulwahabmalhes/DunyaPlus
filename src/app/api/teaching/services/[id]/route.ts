import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update service
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { title, description, currentPrice, currency, type, status } = body;

        const existing = await (prisma as any).teachingService.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('الخدمة');

        const service = await (prisma as any).teachingService.update({
            where: { id },
            data: {
                title,
                description,
                currentPrice: currentPrice !== undefined ? Number(currentPrice) : undefined,
                currency,
                type,
                status,
            },
        });

        return NextResponse.json({ service });
    } catch (error) {
        console.error('PUT Teaching Service Error:', error);
        return serverErrorResponse();
    }
}

// DELETE service
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).teachingService.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('الخدمة');

        await (prisma as any).teachingService.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE Teaching Service Error:', error);
        return serverErrorResponse();
    }
}
