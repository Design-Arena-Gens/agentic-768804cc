import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'What do you want? ? Survey',
  description: 'A simple, elegant survey to capture what people really want.',
  icons: {
    icon: '/favicon.svg'
  },
  openGraph: {
    title: 'What do you want? ? Survey',
    description: 'Capture and share your product ideas in seconds.',
    url: 'https://agentic-768804cc.vercel.app',
    siteName: 'What do you want?',
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What do you want? ? Survey',
    description: 'Capture and share your product ideas in seconds.'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
