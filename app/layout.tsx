import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import type { ReactNode } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { QueryProvider } from "./query-provider";
import "./globals.css";

const quicksand = Quicksand({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  variable: "--font-quicksand",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "Laya",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={quicksand.variable}>
      <body className="min-h-dvh bg-background font-body text-foreground">
        <QueryProvider>
          <div className="relative z-30 flex h-16 items-center justify-end px-4">
            <BackButton />
          </div>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
