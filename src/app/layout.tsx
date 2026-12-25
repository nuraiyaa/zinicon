import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThonikFloatingNav } from "@/components/ThonikFloatingNav";

const circularFallback = Plus_Jakarta_Sans({
  variable: "--font-circular",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "zinicon — the power of connected systems",
    template: "%s — zinicon",
  },
  description:
    "Zinicon is a digital engineering agency building websites, custom software, and guardrailed AI automation with 100% client ownership.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://zinicon.com"),
  openGraph: {
    title: "zinicon — websites, software & ai automation",
    description:
      "Your ambitions realised through websites, custom software, and guardrailed AI automation.",
    type: "website",
    siteName: "zinicon",
    images: [{ url: "/zinicon-logo.png", width: 477, height: 450, alt: "Zinicon" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={circularFallback.variable}>
      <body className="min-h-screen bg-[#F3F3F3] text-[#141414] antialiased selection:bg-[#622C14] selection:text-white">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <ThonikFloatingNav />
      </body>
    </html>
  );
}
