import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "Global Smile: trusted dental care, anywhere",
  description: "Compare total trip cost, book verified dental clinics, and follow your treatment step by step.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full bg-white antialiased`} style={{ colorScheme: "light" }}>
      <body className="flex min-h-full flex-col bg-[#f6f8f9]">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t bg-background py-6 text-center text-sm text-muted-foreground">
          © 2026 Global Smile · Transparent dental care across borders
        </footer>
      </body>
    </html>
  );
}
