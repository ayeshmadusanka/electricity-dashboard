import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from '@/components/Sidebar';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Electricity Dashboard",
  description: "Monitor electricity usage and costs across company spaces",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white min-h-screen`}
      >
        <div className="flex h-screen relative bg-white">
          
          <Sidebar />
          <main className="flex-1 overflow-auto lg:ml-0 relative z-10">
            <div className="pt-16 lg:pt-0 min-h-full">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
