import type { Metadata } from "next";
import { SidebarWrapper } from "@/components/layout/SidebarWrapper";
import { Providers } from "@/components/Providers";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { SmartReminders } from "@/components/ui/SmartReminders";
import { CookieConsent } from "@/components/ui/CookieConsent";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dunya+ | رفيق حياتك",
  description: "A comprehensive Life Operating System to track Finance, Health, Deen, and Career.",
  manifest: "/manifest.json",
  icons: {
    icon: "/assets/brand/icon.png?v=2",
    apple: "/assets/brand/icon.png?v=2",
  },
  keywords: ["productivity", "dashboard", "dunya+", "dunya plus", "planner"],
  authors: [{ name: "Abdul" }],
};

export const viewport = {
  themeColor: "#09090b",
};

import { Indie_Flower } from "next/font/google";

const indieFlower = Indie_Flower({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-indie",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`antialiased bg-background text-foreground ${indieFlower.variable}`} suppressHydrationWarning>
        <Providers>
          <OnboardingWizard />
          <SmartReminders />
          <CookieConsent />
          <SidebarWrapper>
            {children}
          </SidebarWrapper>
        </Providers>
      </body>
    </html>
  );
}
