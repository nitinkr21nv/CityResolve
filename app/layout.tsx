import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { ReactNode } from 'react';
import 'leaflet/dist/leaflet.css';
import ClientProviders from './ClientProvider';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata = {
  title: 'CityResolve — Civic Issue Reporting & Resolution Platform',
  description:
    'A smart civic issue reporting and resolution platform connecting citizens with local authorities. Your City. Your Voice. Real Change.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth">
      <body className="relative bg-[#F8FAFC] text-[#0F172A]">
        <div id="root-content" className="relative z-0">
          <ClientProviders>{children}</ClientProviders>
        </div>
      </body>
    </html>
  );
}
