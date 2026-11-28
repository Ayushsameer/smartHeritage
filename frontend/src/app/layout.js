// app/layout.js
// Root layout for HeritageSmart application
// Configures fonts, global styles, AuthProvider, SidebarProvider, Sidebar, Navbar, and Footer

import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeritageAssistant } from "@/components/HeritageAssistant";
import { PwaRegister } from "@/components/PwaRegister";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const viewport = {
  themeColor: "#c85a32",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  title: "HeritageSmart – Smart Tourism Platform",
  description:
    "Smart web platform for Indian heritage destinations featuring real-time crowd forecasting, time-slot ticketing, and live gate telemetry.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "HeritageSmart",
  },
  keywords: [
    "heritage tourism",
    "smart crowd management",
    "ASI monuments",
    "Taj Mahal ticket booking",
    "real-time tourist counter",
    "offline turnstile verification",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-sandstone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100 font-sans antialiased">
        <AuthProvider>
          <SidebarProvider>
            <div className="flex min-h-screen">
              {/* Responsive Role-Based Sidebar */}
              <Sidebar />

              {/* Main App Content Area */}
              <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </div>
            {/* Floating Heritage Knowledge Assistant */}
            <HeritageAssistant />
            {/* PWA Service Worker & Zero-Network Manager */}
            <PwaRegister />
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
