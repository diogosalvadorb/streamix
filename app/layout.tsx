import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";

import { AppShell } from "@/components/app-shell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Streamix — todas as lives, um só lugar",
    template: "%s | Streamix",
  },
  description:
    "Descubra e acompanhe lives de Twitch, YouTube e Kick em um só lugar. Seu jogo, todas as perspectivas.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#101211",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} min-h-full antialiased`}>
      <body className="min-h-dvh">
        <Suspense fallback={<div className="bg-background min-h-dvh" />}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
