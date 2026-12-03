import type {Metadata} from 'next';
import {Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['600', '700'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'NEXUS — AI Career Intelligence OS',
  description:
    'AI-powered personal career operating system transforming student career confusion into a structured, evolving career journey.',
  openGraph: {
    title: 'NEXUS — AI Career Intelligence OS',
    description:
      'AI-powered personal career operating system transforming student career confusion into a structured, evolving career journey.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXUS — AI Career Intelligence OS',
    description:
      'AI-powered personal career operating system transforming student career confusion into a structured, evolving career journey.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#080C16] text-slate-100 antialiased selection:bg-cyan-500/20 selection:text-cyan-300"
        style={{fontFamily: 'var(--font-body), sans-serif'}}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
