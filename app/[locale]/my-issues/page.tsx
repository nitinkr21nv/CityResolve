"use client";
import { useIssues } from "@/context/IssueContext";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { Issue } from "@/types/issue";
import { MapPin, Search, Clock, Plus } from "lucide-react";

export default function MyIssuesRoute() {
  const t = useTranslations("myIssues");
  const router = useRouter();
  const locale = useLocale();
  const { role, user } = useAuth();
  const { issues, loading, refreshIssues } = useIssues();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  useEffect(() => {
    if (role === "authority") {
      router.push(`/${locale}/viewAll-issues`);
    }
  }, [role, router, locale]);

  useEffect(() => {
    refreshIssues();
  }, [refreshIssues]);

  const normalizeStatus = (s: string) => s.toLowerCase().replace("_", "-");
  const getIssueRefId = (issue: Issue) =>
    issue.referenceId || `CR-${issue._id.slice(-6).toUpperCase()}`;

  const filteredIssues = issues.filter((i: Issue) => {
    if (!user) return false;
    const isOwner = i.createdById === user._id || i.createdByName === user.name;
    if (!isOwner) return false;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      i.location.address.toLowerCase().includes(q) ||
      i.title.toLowerCase().includes(q) ||
      getIssueRefId(i).toLowerCase().includes(q);
    const matchesStatus =
      selectedStatus === "All" || normalizeStatus(i.status) === selectedStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  function getStatusColor(status: string) {
    switch (normalizeStatus(status)) {
      case "open":
        return "bg-sky-50 text-sky-700 border-sky-200";
      case "in-progress":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "resolved":
        return "bg-emerald-50 text-[#0D9488] border-emerald-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">{t("title")}</h1>
            <p className="text-slate-600 text-sm mt-1">
              {t("issuesFound", { count: filteredIssues.length })}
            </p>
          </div>
          <button
            onClick={() => router.push(`/${locale}/report-issue`)}
            className="btn-accent-teal text-xs px-4 py-2.5 inline-flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" />
            {t("reportNewIssue")}
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={t("searchPlaceholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-[#0D9488] outline-none"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:border-[#0D9488] outline-none"
          >
            <option value="All">{t("allStatuses")}</option>
            <option value="open">{t("open")}</option>
            <option value="in-progress">{t("inProgress")}</option>
            <option value="resolved">{t("resolved")}</option>
            <option value="closed">{t("closed")}</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-xl border border-slate-200 h-64 animate-pulse" />
            ))}
          </div>
        ) : filteredIssues.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIssues.map((issue) => {
              const hasImage = issue.images && issue.images.length > 0;
              const [lng, lat] = issue.location.coordinates;
              const st = normalizeStatus(issue.status);
              return (
                <div key={issue._id} className="modern-card overflow-hidden flex flex-col">
                  <div className="relative aspect-video bg-slate-100">
                    {hasImage ? (
                      <Image
                        src={issue.images[0]}
                        alt={issue.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                        <MapPin className="w-6 h-6 text-[#0D9488] mb-1" />
                        <span className="text-xs">{issue.category || "Civic Report"}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[11px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {getIssueRefId(issue)}
                        </span>
                        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded border capitalize ${getStatusColor(st)}`}>
                          {st}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] mb-1">{issue.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mb-3">{issue.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-[#0D9488] hover:underline"
                      >
                        {issue.location.address}
                      </a>
                      <span className="inline-flex items-center gap-1 shrink-0 ml-2 text-slate-400">
                        <Clock className="w-3 h-3" />
                        {issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 text-center py-14 px-6">
            <h3 className="text-lg font-bold text-[#0F172A] mb-1">{t("noIssuesFound")}</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{t("noIssuesDescription")}</p>
            <button
              onClick={() => router.push(`/${locale}/report-issue`)}
              className="btn-accent-teal text-xs px-5 py-2.5"
            >
              {t("reportNewIssue")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
