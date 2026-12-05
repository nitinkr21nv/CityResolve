"use client";
import { useIssues } from "@/context/IssueContext";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useTranslations, useLocale } from "next-intl";
import { Issue } from "@/types/issue";
import Link from "next/link";
import {
  MapPin,
  Search,
  Clock,
  CheckCircle2,
  X,
  AlertCircle,
  Navigation,
  LayoutGrid,
  List,
  Plus,
} from "lucide-react";

const CATEGORIES = [
  "All",
  "Road & Potholes",
  "Garbage & Sanitation",
  "Streetlights",
  "Water Supply",
  "Drainage & Sewage",
  "Road Maintenance",
  "Public Infrastructure",
  "Other",
];

const PRIORITIES = ["All", "urgent", "high", "medium", "low"];

export default function ViewAllIssuesRoute() {
  const t = useTranslations("allIssues");
  const locale = useLocale();
  const { issues, loading, refreshIssues } = useIssues();
  const { role } = useAuth();

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [updatingIssues, setUpdatingIssues] = useState<Set<string>>(new Set());
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number>(5);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState<boolean>(false);
  const [timelineIssue, setTimelineIssue] = useState<Issue | null>(null);

  useEffect(() => {
    refreshIssues();
  }, [refreshIssues]);

  const normalizeStatus = (s: string) => s.toLowerCase().replace("_", "-");

  const getIssueRefId = (issue: Issue) =>
    issue.referenceId || `CR-${issue._id.slice(-6).toUpperCase()}`;

  const filteredIssues = issues.filter((i: Issue) => {
    const q = searchTerm.trim().toLowerCase();
    const refId = getIssueRefId(i).toLowerCase();
    const matchesSearch =
      !q ||
      i.location.address.toLowerCase().includes(q) ||
      i.title.toLowerCase().includes(q) ||
      refId.includes(q);

    const matchesStatus =
      selectedStatus === "All" || normalizeStatus(i.status) === selectedStatus.toLowerCase();

    const matchesCategory =
      selectedCategory === "All" ||
      (i.category || "Public Infrastructure").toLowerCase() === selectedCategory.toLowerCase();

    const matchesPriority =
      selectedPriority === "All" ||
      (i.priority || "medium").toLowerCase() === selectedPriority.toLowerCase();

    if (userLocation && i.location.coordinates && i.location.coordinates.length === 2) {
      const [issueLng, issueLat] = i.location.coordinates;
      const issueDistance = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        issueLat,
        issueLng
      );
      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesPriority &&
        issueDistance <= distance
      );
    }

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError(t("geolocationError"));
      return;
    }

    setIsGettingLocation(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsGettingLocation(false);
      },
      () => {
        setGeoError(t("locationAccessDenied"));
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const updateIssueStatus = async (issueId: string, newStatus: string) => {
    if (role !== "authority" && role !== "admin") return;

    setUpdatingIssues((prev) => new Set(prev).add(issueId));
    setActionError(null);

    try {
      const response = await fetch(`/api/issue`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: issueId, status: newStatus }),
      });

      if (response.ok) {
        await refreshIssues();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || t("updateStatusError"));
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t("updateStatusError"));
    } finally {
      setUpdatingIssues((prev) => {
        const next = new Set(prev);
        next.delete(issueId);
        return next;
      });
    }
  };

  function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLng = (lng2 - lng1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function getStatusStyle(status: string) {
    switch (normalizeStatus(status)) {
      case "open":
        return "bg-sky-50 text-sky-700 border-sky-200";
      case "in-progress":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "resolved":
        return "bg-emerald-50 text-[#0D9488] border-emerald-200";
      case "closed":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  }

  function getPriorityStyle(priority?: string) {
    switch ((priority || "medium").toLowerCase()) {
      case "urgent":
        return "bg-red-50 text-red-700 border-red-200";
      case "high":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "low":
        return "bg-slate-50 text-slate-600 border-slate-200";
      default:
        return "bg-teal-50 text-[#0D9488] border-teal-200";
    }
  }

  function AuthorityControls({ issue }: { issue: Issue }) {
    const st = normalizeStatus(issue.status);
    if ((role !== "authority" && role !== "admin") || st === "closed") return null;

    const isUpdating = updatingIssues.has(issue._id);

    return (
      <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
        {st === "open" && (
          <button
            onClick={() => updateIssueStatus(issue._id, "in-progress")}
            disabled={isUpdating}
            className="flex-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg border border-amber-200 transition-colors disabled:opacity-50"
          >
            {isUpdating ? "..." : t("inProgress")}
          </button>
        )}
        {(st === "open" || st === "in-progress") && (
          <button
            onClick={() => updateIssueStatus(issue._id, "resolved")}
            disabled={isUpdating}
            className="flex-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#0D9488] text-xs font-semibold rounded-lg border border-emerald-200 transition-colors disabled:opacity-50"
          >
            {isUpdating ? "..." : t("markResolved")}
          </button>
        )}
        {st === "resolved" && (
          <button
            onClick={() => updateIssueStatus(issue._id, "closed")}
            disabled={isUpdating}
            className="flex-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors disabled:opacity-50"
          >
            {isUpdating ? "..." : t("closeIssue")}
          </button>
        )}
      </div>
    );
  }

  function IssueCard({ issue, isList = false }: { issue: Issue; isList?: boolean }) {
    const hasImage = issue.images && issue.images.length > 0;
    const [lng, lat] = issue.location.coordinates;
    const st = normalizeStatus(issue.status);

    return (
      <div
        className={`modern-card overflow-hidden flex ${
          isList ? "flex-col sm:flex-row p-4 gap-4" : "flex-col"
        }`}
      >
        {/* Image or Civic Placeholder */}
        <div
          className={`relative bg-slate-100 overflow-hidden shrink-0 ${
            isList ? "w-full sm:w-44 h-36 rounded-xl" : "aspect-video"
          }`}
        >
          {hasImage ? (
            <Image
              src={issue.images[0]}
              alt={issue.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 p-4 text-center">
              <MapPin className="w-7 h-7 text-[#0D9488] mb-1.5" />
              <span className="text-xs font-semibold text-[#0F172A]">
                {issue.category || "Civic Issue"}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">Geo-tagged report</span>
            </div>
          )}

          {issue.isDemo && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0F172A]/85 text-white text-[10px] font-semibold tracking-wide uppercase">
              Demo Sample
            </span>
          )}
        </div>

        {/* Body */}
        <div className={`${isList ? "flex-1 min-w-0" : "p-4 sm:p-5 flex-1"} flex flex-col justify-between`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {getIssueRefId(issue)}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border capitalize ${getPriorityStyle(
                    issue.priority
                  )}`}
                >
                  {issue.priority || "medium"}
                </span>
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border capitalize ${getStatusStyle(
                    st
                  )}`}
                >
                  {st}
                </span>
              </div>
            </div>

            <h3 className="text-base font-bold text-[#0F172A] line-clamp-2 mb-1.5">
              {issue.title}
            </h3>
            <p className="text-xs text-[#0D9488] font-semibold mb-2">
              {issue.category || "Public Infrastructure"}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 mb-3 leading-relaxed">
              {issue.description}
            </p>
          </div>

          <div>
            <div className="flex items-center text-xs text-slate-500 mb-3">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-[#0D9488] hover:underline"
              >
                {issue.location.address}
              </a>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
              <span className="text-xs text-slate-600 font-medium truncate">
                {issue.createdByName || t("anonymous")}
              </span>
              <button
                type="button"
                onClick={() => setTimelineIssue(issue)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#0D9488] transition-colors shrink-0"
              >
                <Clock className="w-3.5 h-3.5" />
                Timeline
              </button>
            </div>

            <AuthorityControls issue={issue} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] flex items-center gap-2.5 flex-wrap">
              <span>{t("title")}</span>
              {role === "authority" && (
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-[#0D9488]/10 text-[#0D9488] rounded-full">
                  {t("authorityView")}
                </span>
              )}
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              {t("issuesFound", { count: filteredIssues.length })} • Includes clearly labeled Patna
              demonstration samples when no citizen reports exist yet.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/report-issue`}
              className="btn-accent-teal text-xs px-4 py-2 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Report Issue
            </Link>

            <div className="hidden md:flex items-center bg-white border border-slate-200 rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded ${
                  viewMode === "grid" ? "bg-[#0F172A] text-white" : "text-slate-600"
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded ${
                  viewMode === "list" ? "bg-[#0F172A] text-white" : "text-slate-600"
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 mb-6 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Search by Reference ID, Title, or Area
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g., CR-PTN-1001, Boring Road, pothole..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-[#0D9488] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:border-[#0D9488] outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Categories" : c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Priority
              </label>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:border-[#0D9488] outline-none capitalize"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p === "All" ? "All Priorities" : p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t("status")}
              </label>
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
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={isGettingLocation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0F172A] transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-[#0D9488]" />
                {isGettingLocation ? t("gettingLocation") : t("useMyLocation")}
              </button>

              {userLocation && (
                <>
                  <select
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                    className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value={1}>{t("within1km")}</option>
                    <option value={2}>{t("within2km")}</option>
                    <option value={5}>{t("within5km")}</option>
                    <option value={10}>{t("within10km")}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setUserLocation(null)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    {t("clearLocationFilter")}
                  </button>
                </>
              )}
              {geoError && <span className="text-xs text-red-600">{geoError}</span>}
            </div>

            {(searchTerm ||
              selectedCategory !== "All" ||
              selectedPriority !== "All" ||
              selectedStatus !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                  setSelectedPriority("All");
                  setSelectedStatus("All");
                }}
                className="text-xs font-semibold text-[#0D9488] hover:underline"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {actionError && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl border border-slate-200 h-72 animate-pulse"
              />
            ))}
          </div>
        ) : filteredIssues.length > 0 ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }
          >
            {filteredIssues.map((issue) => (
              <IssueCard key={issue._id} issue={issue} isList={viewMode === "list"} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 text-center py-14 px-6">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#0F172A] mb-1">{t("noIssuesFound")}</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">
              {t("noIssuesDescription")}
            </p>
            <Link href={`/${locale}/report-issue`} className="btn-accent-teal text-xs px-5 py-2.5">
              Submit a New Complaint
            </Link>
          </div>
        )}
      </div>

      {/* Complaint Progress Timeline Modal */}
      {timelineIssue && (
        <div className="fixed inset-0 z-[2100] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              onClick={() => setTimelineIssue(null)}
              aria-label="Close timeline"
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="font-mono text-xs font-bold text-[#0D9488] bg-[#0D9488]/10 px-2.5 py-1 rounded">
              {getIssueRefId(timelineIssue)}
            </span>
            <h3 className="text-lg font-bold text-[#0F172A] mt-3 pr-6">
              {timelineIssue.title}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{timelineIssue.location.address}</p>

            <div className="mt-6 space-y-4">
              {(timelineIssue.statusHistory && timelineIssue.statusHistory.length > 0
                ? timelineIssue.statusHistory
                : [
                    {
                      status: normalizeStatus(timelineIssue.status),
                      note: "Current recorded complaint status.",
                      updatedAt: timelineIssue.updatedAt || timelineIssue.createdAt || "",
                    },
                  ]
              ).map((entry, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-[#0D9488]/15 text-[#0D9488] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="w-px flex-1 bg-slate-200 my-1" />
                  </div>
                  <div className="pb-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#0F172A]">
                      {entry.status.replace("_", "-")}
                    </p>
                    {entry.note && (
                      <p className="text-xs text-slate-600 mt-0.5">{entry.note}</p>
                    )}
                    {entry.updatedAt && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {new Date(entry.updatedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
