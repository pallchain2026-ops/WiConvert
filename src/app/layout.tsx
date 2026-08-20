import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WiConvert — Next-Gen Image Optimization & Conversion",
  description: "Instantly transform and compress PNG, JPEG, and WebP assets into high-performance WebP, AVIF, and optimized formats seamlessly.",
  keywords: ["image converter", "webp converter", "avif converter", "image optimization", "nextjs tools"],
  authors: [{ name: "WiConvert" }],
  openGraph: {
    title: "WiConvert — Next-Gen Image Optimization",
    description: "Lightning-fast image format conversion and compression pipeline.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-neutral-900 selection:bg-amber-400 selection:text-neutral-950">
        {children}
      </body>
    </html>
  );
}