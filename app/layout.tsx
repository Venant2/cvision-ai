import './globals.css'
import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'CVision AI | AI-Powered Candidate Screening',
  description: 'Upload a Job Description and candidate CVs. Let AI identify your strongest candidates instantly.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={dmSans.className}>{children}</body>
    </html>
  )
}