import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { StoreProvider } from "@/lib/store";
import { TooltipProvider } from "@/components/ui/shadcn";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: "AI Research University — First-principles AI engineering",
  description: "A research-driven curriculum and laboratory for becoming an independent AI research engineer.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <TooltipProvider delayDuration={200}>
          <StoreProvider>
            <Shell>{children}</Shell>
          </StoreProvider>
        </TooltipProvider>
        <Analytics />
      </body>
    </html>
  );
}
