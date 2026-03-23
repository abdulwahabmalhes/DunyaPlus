import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, notFoundResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const logs = await (prisma as any).languageLog.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
            take: 100,
        });

        return NextResponse.json({ logs });
    } catch (error) {
        console.error('GET LanguageLogs Error:', error);
        return serverErrorResponse();
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { date, language, activity, duration } = body;

        if (!language || !duration) {
            return NextResponse.json({ error: 'اللغة والمدة مطلوبان' }, { status: 400 });
        }

        const log = await (prisma as any).languageLog.create({
            data: {
                userId,
                date: date || new Date().toISOString(),
                language,
                activity: activity || '',
                duration: Number(duration),
            },
        });

        return NextResponse.json({ log }, { status: 201 });
    } catch (error) {
        console.error('POST LanguageLog Error:', error);
        return serverErrorResponse();
    }
}
