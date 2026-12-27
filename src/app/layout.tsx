import type { Metadata, Viewport } from 'next'
import { Figtree, Gabarito } from 'next/font/google'
import Script from 'next/script'
import './globals.css'

const heading = Gabarito({ subsets: ['latin'], variable: '--font-heading' })
const body = Figtree({ subsets: ['latin'], variable: '--font-body' })

export const metadata: Metadata = {
  title: 'TripMate | Find your perfect travel companion',
  description: 'Connect with travelers, join group trips, and make local friends.',
  icons: {
    icon: "/icon.svg",
  }
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        {children}

        {/* Google Analytics 4. Loaded once the page is idle so it never competes with the app. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-82QT290B8X"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-82QT290B8X');
          `}
        </Script>
      </body>
    </html>
  )
}
