'use client';

export default function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizeClasses[size]} border-3 border-slate-200 border-t-[#0D9488] rounded-full animate-spin`}
      />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#0F172A] flex items-center justify-center shadow-md mb-4">
          <div className="w-6 h-6 border-2 border-slate-500 border-t-[#14B8A6] rounded-full animate-spin" />
        </div>
        <p className="text-sm font-semibold text-[#0F172A]">CityResolve</p>
        <p className="mt-1 text-xs text-slate-500">Loading civic workspace...</p>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse">
      <div className="h-4 bg-slate-200 rounded w-3/4 mb-4" />
      <div className="h-3 bg-slate-200 rounded w-full mb-2" />
      <div className="h-3 bg-slate-200 rounded w-5/6" />
    </div>
  );
}
