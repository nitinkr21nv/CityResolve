'use client';

import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import CityResolveLogo from '@/components/CityResolveLogo';
import { MapPin, Shield } from 'lucide-react';

export default function Footer() {
  const t = useTranslations('Footer');
  const pathname = usePathname();
  const locale = useLocale();
  const { role } = useAuth();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
  ];

  if (role === 'admin') return null;

  return (
    <footer className="bg-[#0F172A] text-slate-200 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-800">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <CityResolveLogo size={38} dark showTagline />
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              {t('about.description')}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
              <Shield className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Independent civic-tech prototype — not an official government website.</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              {t('quickLinks.title')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href={`/${locale}`} className="text-slate-400 hover:text-[#14B8A6] transition-colors">
                  {t('quickLinks.home')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/report-issue`} className="text-slate-400 hover:text-[#14B8A6] transition-colors">
                  {t('quickLinks.reportIssue')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/viewAll-issues`} className="text-slate-400 hover:text-[#14B8A6] transition-colors">
                  All Issues
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/login`} className="text-slate-400 hover:text-[#14B8A6] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Language & Region */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              {t('language.title')}
            </h3>
            <div className="space-y-2 mb-5">
              {languages.map((lang) => (
                <Link
                  key={lang.code}
                  href={`/${lang.code}${pathname?.substring(3) || ''}`}
                  className="block px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {lang.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Demo Region: Patna, Bihar</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} CityResolve. {t('copyright')}
          </p>
          <p>Your City. Your Voice. Real Change.</p>
        </div>
      </div>
    </footer>
  );
}
