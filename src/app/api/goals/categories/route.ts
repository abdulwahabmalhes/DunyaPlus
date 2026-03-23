import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const categories = await prisma.goalCategory.findMany({
        where: { userId: session.user.id }
    });

    // Seed default categories if none exist
    if (categories.length === 0) {
        const defaults = [
            { name: 'المالية', color: '#fbbf24', userId: session.user.id },
            { name: 'الدينية', color: '#22c55e', userId: session.user.id },
            { name: 'الصحة', color: '#3b82f6', userId: session.user.id },
            { name: 'الثقافية', color: '#a855f7', userId: session.user.id },
            { name: 'شخصي', color: '#ec4899', userId: session.user.id },
        ];
        await prisma.goalCategory.createMany({ data: defaults });
        const newCats = await prisma.goalCategory.findMany({ where: { userId: session.user.id } });
        return NextResponse.json({ categories: newCats });
    }

    return NextResponse.json({ categories });
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const category = await prisma.goalCategory.create({
        data: {
            ...body,
            userId: session.user.id
        }
    });

    return NextResponse.json({ category });
}

export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await prisma.goalCategory.delete({
        where: { id, userId: session.user.id }
    });

    return NextResponse.json({ success: true });
}
