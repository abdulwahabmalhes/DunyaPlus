import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const books = await (prisma as any).book.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
        });

        return NextResponse.json({ books });
    } catch (error) {
        console.error('GET Books Error:', error);
        return serverErrorResponse();
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, author, format, coverUrl, link, status, currentProgress, totalProgress } = body;

        if (!title || !author) {
            return NextResponse.json({ error: 'العنوان والمؤلف مطلوبان' }, { status: 400 });
        }

        const book = await (prisma as any).book.create({
            data: {
                userId,
                title,
                author,
                format: format || 'physical',
                coverUrl,
                link,
                status: status || 'reading',
                currentProgress: Number(currentProgress) || 0,
                totalProgress: Number(totalProgress) || 100,
            },
        });

        return NextResponse.json({ book });
    } catch (error) {
        console.error('POST Book Error:', error);
        return serverErrorResponse();
    }
}
