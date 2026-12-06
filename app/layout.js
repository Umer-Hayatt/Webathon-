import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Global Smile: your dental journey, made transparent",
  description:
    "Compare the total trip cost of dental care, book verified clinics, and follow every step of your treatment.",
};

export const viewport = {
  themeColor: "#0f1d33",
  width: "device-width",
  initialScale: 1,
};

// The landing page (app/page.js) brings its own navbar and story. Every other
// route gets the site header and footer from app/(app)/layout.js.
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} h-full antialiased`} style={{ colorScheme: "light" }} suppressHydrationWarning>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
