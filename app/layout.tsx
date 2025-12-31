import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GreenTrack PRO | AI Driven Eco-Management',
  description: 'Geri dönüşüm ve sürdürülebilirlik yönetim sistemi',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" className="light">
      <body className={inter.className}>{children}</body>
    </html>
  )
}






