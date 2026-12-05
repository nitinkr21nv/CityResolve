'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, Zap, Layers, Clock } from 'lucide-react';

export default function ImpactStats() {
  const t = useTranslations('ImpactStats');
  const { role } = useAuth();

  const highlights = [
    {
      title: 'Unique Reference IDs',
      detail: 'Every complaint receives a human-readable tracking ID (CR-PTN-XXXX) upon submission.',
      icon: Layers,
    },
    {
      title: 'Priority Triage',
      detail: 'Urgent drainage, road safety, and sanitation reports surface first for municipal teams.',
      icon: Zap,
    },
    {
      title: 'Verified Authority Access',
      detail: 'Role-based verification ensures only approved municipal authorities can update resolution status.',
      icon: ShieldCheck,
    },
    {
      title: '24/7 Issue Intake',
      detail: 'Submit geo-tagged civic reports anytime in English, Hindi, or Marathi.',
      icon: Clock,
    },
  ];

  if (role === 'admin') return null;

  return (
    <section className="py-20 px-4 sm:px-6 bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#14B8A6] text-xs font-semibold uppercase tracking-wider mb-3">
            {t('badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            {t('title')}
          </h2>
          <p className="text-base text-slate-300 max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl p-6 bg-slate-800/60 border border-slate-700/80 hover:border-[#0D9488]/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0D9488]/20 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#14B8A6]" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
