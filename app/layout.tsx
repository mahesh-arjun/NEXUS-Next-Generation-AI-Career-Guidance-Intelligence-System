import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakartaSans.variable} ${dmSans.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#090C12] text-slate-100 antialiased selection:bg-sky-400/20 selection:text-sky-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
