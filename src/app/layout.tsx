import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SocialFlow - Social Media Management Platform',
  description: 'Manage all your social media accounts from one powerful platform. Schedule posts, track analytics, and grow your audience.',
  keywords: ['social media', 'scheduling', 'management', 'analytics', 'SaaS'],
  authors: [{ name: 'SocialFlow Team' }],
  openGraph: {
    title: 'SocialFlow - Social Media Management Platform',
    description: 'Manage all your social media accounts from one powerful platform.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SocialFlow - Social Media Management Platform',
    description: 'Manage all your social media accounts from one powerful platform.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  )
}