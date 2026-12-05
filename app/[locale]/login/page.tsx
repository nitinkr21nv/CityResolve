"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import LoadingButton from "../components/LoadingButton";
import CityResolveLogo from "@/components/CityResolveLogo";

export default function LoginPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Auth.Login");
  const { isAuthenticated, role, login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      if (role === "admin") {
        router.push(`/${locale}/admin/dashboard`);
      } else {
        router.push(`/${locale}`);
      }
    }
  }, [isAuthenticated, role, router, locale]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsSuccess(false);

    try {
      await login(form.email, form.password);
      setIsSuccess(true);
      setMessage("Login successful! Redirecting...");
    } catch (error: any) {
      setIsSuccess(false);
      setMessage(error?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 flex flex-col items-center">
          <CityResolveLogo size={40} />
          <p className="text-slate-500 text-xs mt-2">{t("secureLogin")}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-7 sm:p-8 border border-slate-200">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A] mb-1">{t("title")}</h2>
            <p className="text-slate-500 text-sm">{t("welcomeBack")}</p>
          </div>

          {message && (
            <div
              className={`p-3 rounded-xl text-xs font-medium text-center mb-4 ${
                isSuccess
                  ? "bg-emerald-50 text-[#0D9488] border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t("emailLabel")}
              </label>
              <input
                type="email"
                name="email"
                placeholder={t("emailPlaceholder")}
                value={form.email}
                onChange={handleChange}
                required
                className="w-full text-[#0F172A] px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 outline-none placeholder-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t("passwordLabel")}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={t("passwordPlaceholder")}
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full text-[#0F172A] px-3.5 py-2.5 pr-11 text-sm border border-slate-300 rounded-xl focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 outline-none placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="text-right">
              <Link
                href={`/${locale}/forget-password`}
                className="text-xs font-medium text-[#0D9488] hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-accent-teal py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? t("signingIn") : t("signInButton")}
            </button>
          </form>

          <div className="my-5 flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="px-3 text-xs text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <div className="space-y-2.5">
            <p className="text-center text-xs text-slate-500">{t("noAccount")}</p>
            <LoadingButton
              onClick={() => router.push(`/${locale}/signup?role=user`)}
              text={t("signUpUser")}
              loadingText={t("signUpUser")}
              className="w-full px-4 py-2.5 btn-secondary-glass text-xs font-semibold"
            />
            <LoadingButton
              onClick={() => router.push(`/${locale}/signup?role=authority`)}
              text={t("signUpAuthority")}
              loadingText={t("signUpAuthority")}
              className="w-full px-4 py-2.5 btn-primary-gradient text-xs font-semibold"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
