import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // Add custom security headers if needed beyond next.config.ts
    // For example, protecting against brute-force (simplified)
    // In a real high-traffic scenario, we'd use Vercel's Edge Config or an external service.

    return response;
}

export const config = {
    matcher: '/api/:path*',
};
