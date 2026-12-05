"use client";
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { Menu, LogOut, Settings, ShieldCheck } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import LoadingButton from './LoadingButton';
import CityResolveLogo from '@/components/CityResolveLogo';

type HeaderProps = {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  mounted: boolean;
  navLinks: Array<{ name: string; href: string }>;
  onLogout: () => void;
  onLoginClick: () => void;
  onSignupClick: () => void;
};

export default function Header({
  menuOpen,
  setMenuOpen,
  navLinks,
  onLogout,
  onLoginClick,
  onSignupClick,
}: HeaderProps) {
  const t = useTranslations('Header');
  const pathname = usePathname();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, isAuthenticated, logout } = useAuth();
  const locale = useLocale();

  const handleLogout = async () => {
    setShowDropdown(false);
    await logout();
    router.refresh();
    router.push(`/${locale}`);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLoginClick = async () => {
    await onLoginClick();
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <header className="sticky top-0 w-full z-[1999] navbar text-[#0F172A]">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-2">
          {user?.role !== 'admin' && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Open Menu"
            >
              <Menu size={22} />
            </button>
          )}

          <Link href={`/${locale}`} className="flex items-center group cursor-pointer">
            <CityResolveLogo size={36} />
          </Link>
        </div>

        {/* Desktop Nav */}
        {(!user || user.role === 'user' || user.role === 'authority') && (
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 ml-auto">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0D9488]/10 text-[#0D9488]'
                      : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="ml-2">
              <LanguageSwitcher />
            </div>

            {isAuthenticated && user ? (
              <div className="relative ml-3" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-full border border-slate-200 hover:border-[#0D9488] bg-white transition-colors"
                >
                  <div className="w-8 h-8 bg-[#0F172A] rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    {getInitials(user.name)}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 max-w-[110px] truncate hidden lg:inline">
                    {user.name}
                  </span>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2.5 w-68 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#0D9488] rounded-lg flex items-center justify-center text-white font-bold text-sm">
                          {getInitials(user.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#0F172A] truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {t(`profile.${user.role}Role`)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="py-1.5">
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          router.push(`/${locale}/profile-settings`);
                        }}
                        className="w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-slate-500" />
                        <span className="font-medium">{t('profile.settings')}</span>
                      </button>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          onLogout();
                        }}
                        className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-red-600" />
                        <span className="font-medium">{t('profile.signOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 ml-3">
                <LoadingButton
                  onClick={handleLoginClick}
                  text={t('login')}
                  loadingText={t('login')}
                  className="btn-secondary-glass text-sm px-4 py-2"
                />
                <button
                  onClick={onSignupClick}
                  className="btn-accent-teal text-sm px-4 py-2"
                >
                  {t('sign up')}
                </button>
              </div>
            )}
          </nav>
        )}

        {user?.role === 'admin' && (
          <nav className="hidden md:flex items-center gap-4 ml-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-white text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
              Admin Console
            </span>

            {isAuthenticated && user && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1.5 rounded-full border border-slate-200 hover:border-[#0D9488]"
                >
                  <div className="w-8 h-8 bg-[#0D9488] rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    {getInitials(user.name)}
                  </div>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{t(`profile.${user.role}Role`)}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        router.push(`/${locale}/admin/dashboard`);
                      }}
                      className="w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4 text-slate-500" />
                      <span>Admin Dashboard</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        onLogout();
                      }}
                      className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      <span>{t('profile.signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>
        )}

        {/* Mobile Auth Section */}
        <div className="md:hidden flex items-center ml-auto">
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-8 h-8 bg-[#0F172A] rounded-full flex items-center justify-center text-white font-semibold text-xs"
              >
                {getInitials(user.name)}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      router.push(`/${locale}/profile-settings`);
                    }}
                    className="flex items-center w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {t('profile.settings')}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    {t('profile.signOut')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <LoadingButton
              onClick={handleLoginClick}
              text={t('login')}
              loadingText={t('login')}
              className="btn-primary-gradient text-xs px-3.5 py-2"
            />
          )}
        </div>
      </div>
    </header>
  );
}
