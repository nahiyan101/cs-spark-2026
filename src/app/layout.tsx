import type { Metadata } from "next";
import { Baloo_Da_2, Noto_Sans_Bengali } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const bengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
});

const heading = Baloo_Da_2({
  variable: "--font-heading",
  subsets: ["bengali", "latin"],
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${bengali.variable} ${heading.variable}`}>
      <body className="min-h-screen bg-page font-sans text-ink antialiased print:bg-white">
        {children}
      </body>
    </html>
  );
}
