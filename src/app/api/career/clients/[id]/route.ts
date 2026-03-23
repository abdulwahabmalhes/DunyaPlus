import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update client
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { name, phone, email, companyName } = body;

        const existing = await (prisma as any).client.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('العميل');

        const client = await (prisma as any).client.update({
            where: { id },
            data: { name, phone, email, companyName },
        });

        return NextResponse.json({ client });
    } catch (error) {
        console.error('PUT Client Error:', error);
        return serverErrorResponse();
    }
}

// DELETE client
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).client.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('العميل');

        await (prisma as any).client.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE Client Error:', error);
        return serverErrorResponse();
    }
}
