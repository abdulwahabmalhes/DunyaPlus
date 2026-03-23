import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update project
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { title, clientId, clientName, value, paidAmount, currency, status, serviceDetails, notes } = body;

        const existing = await (prisma as any).project.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('المشروع');

        const project = await (prisma as any).project.update({
            where: { id },
            data: {
                title,
                clientId,
                clientName,
                value: value !== undefined ? Number(value) : undefined,
                paidAmount: paidAmount !== undefined ? Number(paidAmount) : undefined,
                currency,
                status,
                serviceDetails,
                notes,
            },
        });

        return NextResponse.json({ project });
    } catch (error) {
        console.error('PUT Project Error:', error);
        return serverErrorResponse();
    }
}

// DELETE project
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).project.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('المشروع');

        await (prisma as any).project.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE Project Error:', error);
        return serverErrorResponse();
    }
}
