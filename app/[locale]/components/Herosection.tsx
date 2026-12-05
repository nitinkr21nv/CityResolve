'use client';

import { useTranslations, useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { useAuth } from '@/context/AuthContext';
import AdminDashboard from '../admin/dashboard/page';
import LoadingButton from './LoadingButton';
import { ShieldCheck, MapPin, CheckCircle2, Clock } from 'lucide-react';

const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] lg:h-[420px] rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm text-slate-500">
      Loading live map preview...
    </div>
  ),
});

export default function HeroSection() {
  const t = useTranslations('HeroSection');
  const { role } = useAuth();
  const locale = useLocale();

  if (role === 'admin') {
    return <AdminDashboard />;
  }

  return (
    <section className="relative bg-[#F8FAFC] border-b border-slate-200 pt-12 pb-16 lg:pt-16 lg:pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* LEFT: Editorial Civic-Tech Copy & CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6 animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white rounded-full border border-slate-200 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#0D9488]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
              {t('badge')}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold text-[#0F172A] leading-[1.12] tracking-tight">
            Your City. Your Voice.{' '}
            <span className="text-[#0D9488]">Real Change.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            {t('subTitle')}
          </p>

          {/* Key civic capabilities */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-1">
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3.5 py-3">
              <MapPin className="w-4 h-4 text-[#0D9488] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Geo-Tagged</p>
                <p className="text-[11px] text-slate-500">Patna Demo Region</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3.5 py-3">
              <Clock className="w-4 h-4 text-[#0D9488] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Reference ID</p>
                <p className="text-[11px] text-slate-500">Timeline Tracking</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3.5 py-3">
              <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Verified Flow</p>
                <p className="text-[11px] text-slate-500">Role-Based Access</p>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto pt-2">
            <LoadingButton
              loadingText={t('ReportButton')}
              onClick={() => (window.location.href = `/${locale}/report-issue`)}
              text={t('ReportButton')}
              className="btn-accent-teal px-6 py-3 text-sm font-semibold"
            />
            <LoadingButton
              onClick={() => (window.location.href = `/${locale}/viewAll-issues`)}
              loadingText={t('viewAllIssue')}
              text={t('viewAllIssue')}
              className="btn-secondary-glass px-6 py-3 text-sm font-semibold"
            />
          </div>

          <p className="text-xs text-slate-500">
            Independent civic-tech prototype supporting English, Hindi & Marathi.
          </p>
        </div>

        {/* RIGHT: Live Map Card */}
        <div className="lg:col-span-6 relative animate-slide-in-right">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-lg">
            <div className="flex items-center justify-between px-2 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" />
                <span className="text-xs font-semibold text-[#0F172A]">
                  Patna Civic Map Preview
                </span>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Sample Ward Markers
              </span>
            </div>

            <MapComponent />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 py-2 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
                <span className="text-xs font-medium text-[#0F172A]">
                  {t('realTimeUpdates')}
                </span>
              </div>
              <span className="text-xs text-slate-500">{t('trackReports')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
