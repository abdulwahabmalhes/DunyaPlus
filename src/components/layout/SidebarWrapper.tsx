"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/modules/Sidebar";
import { MainWrapper } from "@/components/layout/MainWrapper";

export function SidebarWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // Check if current path is an admin page
    const isAdminPage = pathname?.startsWith('/admin');

    if (isAdminPage) {
        return (
            <main className="min-h-screen w-full">
                {children}
            </main>
        );
    }

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <MainWrapper>
                {children}
            </MainWrapper>
        </div>
    );
}
