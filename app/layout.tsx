import type {Metadata} from 'next';
import './globals.css';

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
    <html lang="en" className="dark" suppressHydrationWarning>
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
