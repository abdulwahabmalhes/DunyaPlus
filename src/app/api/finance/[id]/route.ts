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

        const existing = await prisma.finance.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('المعاملة المالية');

        const transaction = await prisma.finance.update({
            where: { id },
            data: {
                ...(body.type !== undefined && { type: body.type }),
                ...(body.category !== undefined && { category: body.category }),
                ...(body.amount !== undefined && { amount: body.amount }),
                ...(body.description !== undefined && { description: body.description }),
                ...(body.date !== undefined && { date: body.date }),
                ...(body.weddingFundAllocation !== undefined && { weddingFundAllocation: body.weddingFundAllocation }),
            },
        });

        return NextResponse.json({ transaction });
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

        const existing = await prisma.finance.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('المعاملة المالية');

        await prisma.finance.delete({ where: { id } });
        return NextResponse.json({ message: 'تم حذف المعاملة بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
