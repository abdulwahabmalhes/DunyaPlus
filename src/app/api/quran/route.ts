import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET user's Quran progress
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const progress = await (prisma as any).quranProgress.findMany({
            where: { userId },
            orderBy: { surahNumber: 'asc' },
        });

        return NextResponse.json({ progress });
    } catch (error) {
        console.error('GET Quran Progress Error:', error);
        return serverErrorResponse();
    }
}

// POST new surah to track
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { surahNumber, surahNameAr, surahNameEn, totalVerses } = body;

        // Check if already tracking
        const existing = await (prisma as any).quranProgress.findFirst({
            where: { userId, surahNumber }
        });

        if (existing) {
            return NextResponse.json({ error: 'هذه السورة موجودة بالفعل في قائمة التتبع' }, { status: 400 });
        }

        const progress = await (prisma as any).quranProgress.create({
            data: {
                userId,
                surahNumber,
                surahNameAr,
                surahNameEn,
                totalVerses,
                memorizedVerses: 0,
                status: 'memorizing'
            },
        });

        return NextResponse.json({ progress });
    } catch (error) {
        console.error('POST Quran Progress Error:', error);
        return serverErrorResponse();
    }
}

// DELETE all (optional but used in UI)
export async function DELETE(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        await (prisma as any).quranProgress.deleteMany({
            where: { userId }
        });

        return NextResponse.json({ message: 'تم مسح كافة البيانات بنجاح' });
    } catch (error) {
        console.error('DELETE All Quran Progress Error:', error);
        return serverErrorResponse();
    }
}
