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
  title: "LOUDWRIST — LW-01",
  description: "LW-01 streetwear smartwatch.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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