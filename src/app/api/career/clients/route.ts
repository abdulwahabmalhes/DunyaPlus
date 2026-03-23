import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all clients
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const clients = await (prisma as any).client.findMany({
            where: { userId },
            orderBy: { name: 'asc' },
        });

        return NextResponse.json({ clients });
    } catch (error) {
        console.error('GET Clients Error:', error);
        return serverErrorResponse();
    }
}

// POST new client
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { name, phone, email, companyName } = body;

        if (!name) return NextResponse.json({ error: 'الاسم مطلوب' }, { status: 400 });

        const client = await (prisma as any).client.create({
            data: {
                userId,
                name,
                phone,
                email,
                companyName,
            },
        });

        return NextResponse.json({ client });
    } catch (error) {
        console.error('POST Client Error:', error);
        return serverErrorResponse();
    }
}
