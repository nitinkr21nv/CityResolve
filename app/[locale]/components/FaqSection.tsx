'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useAuth } from '@/context/AuthContext';
import { Plus, Minus, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export default function FaqSection() {
  const t = useTranslations('FAQ');
  const locale = useLocale();
  const { role } = useAuth();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = ['anonymity', 'process', 'languages', 'response', 'verification'];

  if (role === 'admin') return null;

  return (
    <section className="py-20 px-4 sm:px-6 bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 text-[#0F172A] text-xs font-semibold uppercase tracking-wider mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-[#0D9488]" />
            {t('badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F172A] mb-3">
            {t('title')}
          </h2>
          <p className="text-base text-slate-600">{t('subtitle')}</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq}
                className={`bg-white rounded-xl border transition-colors ${
                  isOpen ? 'border-[#0D9488] shadow-sm' : 'border-slate-200'
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4"
                >
                  <h3 className="font-semibold text-sm sm:text-base text-[#0F172A]">
                    {t(`${faq}.question`)}
                  </h3>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? 'bg-[#0D9488] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {t(`${faq}.answer`)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href={`/${locale}/report-issue`}
            className="btn-primary-gradient inline-flex items-center gap-2 text-sm px-6 py-2.5"
          >
            Report an Issue Now
          </Link>
        </div>
      </div>
    </section>
  );
}
