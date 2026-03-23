import { cookies } from 'next/headers';

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'super-secret-admin-token-2026';

export async function checkAdminAuth(): Promise<boolean> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('admin_token')?.value;
        return token === ADMIN_SECRET;
    } catch {
        return false;
    }
}
