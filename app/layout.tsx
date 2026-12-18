import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SoundsControl } from "@/components/ui/SoundsControl";
import { QueryProvider } from "./query-provider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const switzer = localFont({
  src: "../fonts/Switzer.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-switzer",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  title: "Layering",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${switzer.variable}`}>
      <body className="min-h-dvh bg-background font-body text-foreground">
        <QueryProvider>
          <div className="flex justify-end px-4 py-3">
            <SoundsControl />
          </div>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
