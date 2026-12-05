'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useAuth } from '@/context/AuthContext';
import { MapPin, Globe, Camera, TrendingUp, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Features() {
  const t = useTranslations('Features');
  const locale = useLocale();
  const { role } = useAuth();

  const features = [
    { key: 'locationBased', icon: MapPin },
    { key: 'multiLanguage', icon: Globe },
    { key: 'photoEvidence', icon: Camera },
    { key: 'trackProgress', icon: TrendingUp },
  ];

  if (role === 'admin') return null;

  return (
    <section className="py-20 px-4 sm:px-6 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/70 text-[#0F172A] text-xs font-semibold uppercase tracking-wider mb-3">
            {t('badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] mb-3">
            {t('title')}
          </h2>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.key} className="modern-card p-6">
                <div className="w-11 h-11 rounded-xl bg-[#0D9488]/10 border border-[#0D9488]/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#0D9488]" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-2">
                  {t(`${feature.key}.title`)}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t(`${feature.key}.description`)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-slate-600 mb-3">{t('ctaText')}</p>
          <Link
            href={`/${locale}/report-issue`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors"
          >
            <span>{t('ctaButton')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
