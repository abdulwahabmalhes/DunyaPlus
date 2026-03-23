"use client";

import { usePathname } from "next/navigation";

export function MainWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAuthPage = pathname === '/login' || pathname === '/register';

    return (
        <main className={`flex-1 p-4 md:p-8 overflow-x-hidden ${isAuthPage ? '' : 'md:mr-64'}`}>
            {children}
        </main>
    );
}
