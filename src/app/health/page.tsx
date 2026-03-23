"use client";

import dynamic from "next/dynamic";

const HealthModule = dynamic(
    () => import("@/components/modules/health/HealthModule").then((mod) => mod.HealthModule),
    { ssr: false }
);

export default function HealthPage() {
    return (
        <div className="max-w-[1600px] mx-auto">
            <HealthModule />
        </div>
    );
}
