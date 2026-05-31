import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Did They Vote For It?',
  description: 'Indian Parliament, made readable. Search any bill, see every vote.'
};

const navItems = [
  ['Bills', '/bills'],
  ['MPs', '/mp'],
  ['Compare', '/compare'],
  ['Insights', '/insights'],
  ['About', '/about']
] as const;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b bg-white/90 backdrop-blur">
          <nav className="container-page flex min-h-16 flex-wrap items-center justify-between gap-3 py-3" aria-label="Primary navigation">
            <Link href="/" className="text-base font-bold tracking-normal text-teal-900">
              Did They Vote For It?
            </Link>
            <div className="flex flex-wrap items-center gap-1 text-sm">
              {navItems.map(([label, href]) => (
                <Link key={href} href={href} className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100 hover:text-slate-950">
                  {label}
                </Link>
              ))}
              <button className="rounded-md border px-3 py-2 text-sm text-slate-700" aria-label="Switch language to Hindi">
                Hindi
              </button>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
