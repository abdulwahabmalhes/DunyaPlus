import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/api-helpers';
import bcrypt from 'bcryptjs';

export async function PUT(req: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { username, password } = await req.json();

        const updates: any = {};
        if (username) updates.username = username;
        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updates,
        });

        return NextResponse.json({
            message: 'User updated successfully',
            user: {
                id: updatedUser.id,
                username: updatedUser.username,
            },
        });
    } catch (error: any) {
        console.error('Error updating user:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
