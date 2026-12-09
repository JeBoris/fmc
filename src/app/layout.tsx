import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";

//what is inter?
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

//is this told to the browser?
export const metadata: Metadata = {
  title: "Fill My Cup | Community Builder",
  description:
    "A warm community space for events, needs, prayer, and encouragement.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#faf8f5] text-[#2c2c2c] antialiased">
        {/* is Providers the login logic? */}
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-amber-200/60 bg-amber-50/50 py-6 text-center text-sm text-amber-900/70">
            Fill My Cup Community · Built with care
          </footer>
        </Providers>
      </body>
    </html>
  );
}
