'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useAuth } from '@/context/AuthContext';
import { MapPin, FileText, Activity, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function HowItWorksSection() {
  const t = useTranslations('HowItWorks');
  const locale = useLocale();
  const { role } = useAuth();

  const steps = [
    { key: 'step1', icon: MapPin },
    { key: 'step2', icon: FileText },
    { key: 'step3', icon: Activity },
  ];

  if (role === 'admin') return null;

  return (
    <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D9488]/10 text-[#0D9488] text-xs font-semibold uppercase tracking-wider mb-3">
            {t('badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] mb-3">
            {t('title')}
          </h2>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.key}
                className="modern-card p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#0F172A] flex items-center justify-center text-white">
                      <Icon className="w-5 h-5 text-[#14B8A6]" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Step 0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-2">
                    {t(`${step.key}.title`)}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {t(`${step.key}.description`)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href={`/${locale}/report-issue`}
            className="btn-primary-gradient inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
          >
            <span>{t('ctaButton')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
