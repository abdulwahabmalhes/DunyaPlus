import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { username, password, name, email } = body;

        // Validation
        if (!username || !password) {
            return NextResponse.json(
                { error: 'اسم المستخدم وكلمة المرور مطلوبان' },
                { status: 400 }
            );
        }

        if (password.length < 4) {
            return NextResponse.json(
                { error: 'كلمة المرور قصيرة جداً (4 أحرف على الأقل)' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { username },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'اسم المستخدم موجود بالفعل' },
                { status: 400 }
            );
        }

        // Check email if provided
        if (email) {
            const existingEmail = await prisma.user.findUnique({
                where: { email },
            });

            if (existingEmail) {
                return NextResponse.json(
                    { error: 'البريد الإلكتروني مستخدم بالفعل' },
                    { status: 400 }
                );
            }
        }


        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                name: name || username,
                // Only include email if it's provided and not empty
                ...(email && email.trim() !== '' ? { email } : {}),
            },
            select: {
                id: true,
                username: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        // Trigger Welcome Email (Async - don't block the response)
        if (user.email) {
            const { EmailService } = await import('@/lib/email');
            EmailService.sendWelcomeEmail(user.email, user.name || user.username).catch(err => {
                console.error('Failed to send welcome email:', err);
            });
        }

        return NextResponse.json(
            {
                message: 'تم إنشاء الحساب بنجاح',
                user
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Registration error:', error);
        return NextResponse.json(
            {
                error: 'حدث خطأ في الخادم',
                details: error.message
            },
            { status: 500 }
        );
    }
}
