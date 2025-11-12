import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'What do you want? ? Design Arena',
  description: 'A delightful micro-survey to capture what you want right now.',
  metadataBase: new URL('https://agentic-b6c9762a.vercel.app'),
  openGraph: {
    title: 'What do you want? ? Design Arena',
    description: 'Share what you want in seconds, generate a link to revisit or share.',
    url: 'https://agentic-b6c9762a.vercel.app',
    siteName: 'Design Arena',
    images: [
      { url: '/og.png', width: 1200, height: 630, alt: 'What do you want?' }
    ],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What do you want? ? Design Arena',
    description: 'Share what you want in seconds.'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
