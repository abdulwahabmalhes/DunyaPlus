import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const notes = await (prisma as any).note.findMany({
            where: { userId },
            orderBy: [
                { isPinned: 'desc' },
                { createdAt: 'desc' }
            ],
        });

        return NextResponse.json({ notes });
    } catch (error) {
        console.error('GET Notes Error:', error);
        return serverErrorResponse();
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, content, tags } = body;

        const note = await (prisma as any).note.create({
            data: {
                userId,
                title: title || "ملاحظة بدون عنوان",
                content: content || "",
                tags: tags || [],
                isPinned: false
            },
        });

        return NextResponse.json({ note });
    } catch (error) {
        console.error('POST Note Error:', error);
        return serverErrorResponse();
    }
}
