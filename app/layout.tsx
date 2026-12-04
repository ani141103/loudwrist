import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { BACKDROP_VARIANT } from "@/lib/config";
import "./globals.css";
import CustomCursor from "@/components/ui/CustomCursor";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-barlow-condensed",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://YOUR-SITE.vercel.app"),
  title: "LOUDWRIST LW-01: fictional streetwear smartwatch concept",
  description:
    "An interactive 3D smartwatch configurator built with Next.js and React Three Fiber. LOUDWRIST is a fictional brand.",
  openGraph: { type: "website", siteName: "LOUDWRIST" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ff4d00",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-backdrop={BACKDROP_VARIANT}
      className={`${barlowCondensed.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-svh font-body">
        {children}
        <CustomCursor />
      </body>
    </html>
  );
}