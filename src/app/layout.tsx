import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "AI Research University — First-principles AI engineering",
  description: "A research-driven curriculum and laboratory for becoming an independent AI research engineer.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
