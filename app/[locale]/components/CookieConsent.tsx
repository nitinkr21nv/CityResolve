'use client';

import { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cityresolve_cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleChoice = (value: 'accepted' | 'declined') => {
    localStorage.setItem('cityresolve_cookie_consent', value);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[9998]">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 relative">
        <div className="w-10 h-10 bg-[#0F172A] rounded-lg flex items-center justify-center shrink-0">
          <Cookie className="w-5 h-5 text-[#14B8A6]" />
        </div>
        <div className="flex-1 pr-6">
          <h3 className="text-sm font-semibold text-[#0F172A]">Essential Session Cookies</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            CityResolve uses essential cookies for secure authentication and language preferences.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleChoice('accepted')}
            className="flex-1 sm:flex-initial px-4 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Accept
          </button>
          <button
            onClick={() => handleChoice('declined')}
            className="flex-1 sm:flex-initial px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
          >
            Decline
          </button>
        </div>
        <button
          onClick={() => handleChoice('declined')}
          className="absolute top-3 right-3 p-1 text-slate-400 hover:text-slate-600"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
