import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Helper function to get authenticated user
export async function getAuthenticatedUser() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return null;
    }

    return (session.user as any).id;
}

// Standard error responses
export function unauthorizedResponse() {
    return NextResponse.json(
        { error: 'غير مصرح. يرجى تسجيل الدخول' },
        { status: 401 }
    );
}

export function notFoundResponse(item: string = 'العنصر') {
    return NextResponse.json(
        { error: `${item} غير موجود` },
        { status: 404 }
    );
}

export function badRequestResponse(message: string) {
    return NextResponse.json(
        { error: message },
        { status: 400 }
    );
}

export function serverErrorResponse(error?: any) {
    console.error('Server error:', error);
    return NextResponse.json(
        { error: 'حدث خطأ في الخادم' },
        { status: 500 }
    );
}
