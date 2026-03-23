import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Admin credentials from environment variables
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'super-secret-admin-token-2026';

// POST - Admin login
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return NextResponse.json({ error: 'اسم المستخدم وكلمة السر مطلوبة' }, { status: 400 });
        }

        // Check credentials
        console.log('Admin login attempt:', username);
        if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
            console.log('Admin login failed: Invalid credentials');
            return NextResponse.json({ error: 'بيانات خاطئة' }, { status: 401 });
        }

        console.log('Admin login success, setting cookie...');

        // Set admin session cookie
        const cookieStore = await cookies();
        cookieStore.set('admin_token', ADMIN_SECRET, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
            path: '/',
        });

        return NextResponse.json({ success: true, message: 'تم تسجيل الدخول بنجاح' });
    } catch (error) {
        console.error('Admin login error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}

// GET - Check admin session
export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('admin_token')?.value;
        console.log('Admin auth check. Token found:', !!token);

        if (token === ADMIN_SECRET) {
            return NextResponse.json({ isAdmin: true });
        }

        return NextResponse.json({ isAdmin: false }, { status: 401 });
    } catch {
        return NextResponse.json({ isAdmin: false }, { status: 401 });
    }
}

// DELETE - Admin logout
export async function DELETE() {
    try {
        const cookieStore = await cookies();
        cookieStore.delete('admin_token');
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}
