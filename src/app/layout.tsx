import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from '@/app/providers'
import '@/app/globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Hook Generator — Win More Upwork Projects',
  description:
    'Generate compelling opening hooks for your Upwork proposals. Stand out from 50+ applicants with attention-grabbing first lines.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="bg-noise font-body">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
