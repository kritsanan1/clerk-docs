import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs';
import { dark } from '@clerk/themes';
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
  title: "Social Media Manager - Schedule & Manage Your Posts",
  description: "Professional social media management platform for scheduling posts across multiple platforms",
  keywords: ["social media", "scheduling", "management", "marketing", "automation"],
  authors: [{ name: "Social Media Manager" }],
  openGraph: {
    title: "Social Media Manager",
    description: "Professional social media management platform",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Social Media Manager",
    description: "Professional social media management platform",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: '#3b82f6',
          colorBackground: '#0f172a',
          colorInputBackground: '#1e293b',
          colorInputText: '#f8fafc',
        },
        elements: {
          formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
          card: 'bg-slate-800 border-slate-700',
          headerTitle: 'text-white',
          headerSubtitle: 'text-slate-300',
          socialButtonsBlockButton: 'bg-slate-700 hover:bg-slate-600 text-white border-slate-600',
          formFieldInput: 'bg-slate-700 border-slate-600 text-white',
          footerActionLink: 'text-blue-400 hover:text-blue-300',
        },
      }}
    >
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-900 text-white`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
