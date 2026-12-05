'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { X, MapPin } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useLocale } from 'next-intl';
import CityResolveLogo from '@/components/CityResolveLogo';

type SidebarProps = {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  mounted: boolean;
  navLinks: Array<{ name: string; href: string }>;
};

const Sidebar = ({ menuOpen, setMenuOpen, mounted, navLinks }: SidebarProps) => {
  const pathname = usePathname();
  const locale = useLocale();

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[2000] transition-all duration-300 ${
          menuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={() => setMenuOpen(false)}
      />
      <div
        className={`fixed top-0 left-0 h-full w-[85%] max-w-sm bg-white z-[2001] transition-transform duration-300 text-[#0F172A] shadow-2xl ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <Link href={`/${locale}`} onClick={() => setMenuOpen(false)}>
            <CityResolveLogo size={34} />
          </Link>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close Menu"
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X size={22} className="text-slate-600" />
          </button>
        </div>

        <nav className="flex flex-col h-[calc(100vh-76px)] px-5 py-6 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                mounted && pathname === link.href
                  ? 'bg-[#0D9488] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-6 mt-6 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">
              Language
            </p>
            <div className="px-2">
              <LanguageSwitcher />
            </div>
          </div>

          <div className="mt-auto pt-6">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488] mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>CityResolve Prototype</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Default demo region: Patna, Bihar. Independent civic-tech platform.
              </p>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
