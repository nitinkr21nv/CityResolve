'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '@/context/AuthContext';
import { Quote } from 'lucide-react';

export default function TestimonialsSection() {
  const t = useTranslations('Testimonials');
  const { role } = useAuth();

  if (role === 'admin') return null;

  const testimonials = [
    { key: 'user1', initials: 'RV' },
    { key: 'user2', initials: 'SK' },
    { key: 'user3', initials: 'AS' },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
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

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div key={item.key} className="modern-card p-6 flex flex-col justify-between">
              <div>
                <Quote className="w-6 h-6 text-[#0D9488] mb-4" />
                <blockquote className="text-sm text-slate-700 leading-relaxed mb-6">
                  "{t(`${item.key}.quote`)}"
                </blockquote>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-bold">
                  {item.initials}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {t(`${item.key}.name`)}
                  </h3>
                  <p className="text-xs text-slate-500">{t(`${item.key}.location`)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
