"use client";

import { CheckCircle, XCircle, FileText, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminDashboardClient({ user }: { user: any }) {
  const [authorities, setAuthorities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAuthorities() {
      try {
        const res = await fetch("/api/authorities", { credentials: "include" });
        if (!res.ok) {
          throw new Error("Failed to fetch authorities");
        }
        const data = await res.json();
        setAuthorities(data);
      } catch (err) {
        setError("Failed to load authorities");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAuthorities();
  }, []);

  async function handleVerify(id: string, status: "approved" | "rejected") {
    try {
      const res = await fetch(`/api/authority/${id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update");

      setAuthorities((prev) =>
        prev.map((auth) =>
          auth._id === id ? { ...auth, authorityVerified: status } : auth
        )
      );
    } catch (err) {
      console.error(err);
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === "approved") return "bg-emerald-50 text-[#0D9488] border-emerald-200";
    if (status === "rejected") return "bg-red-50 text-red-700 border-red-200";
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-200 border-t-[#0D9488] mx-auto" />
          <p className="mt-3 text-sm text-slate-600">Loading authority queue...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
          <p className="mt-3 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <main className="mx-auto max-w-7xl py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-white text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
            CityResolve Admin Governance
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-1">
            Authority Verification Queue
          </h2>
          <p className="text-slate-600 text-sm">
            Review and approve credentials submitted by local municipal authorities.
          </p>
        </div>

        <div className="hidden lg:block bg-white rounded-2xl shadow-xs overflow-hidden border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5 text-left font-semibold text-slate-700">Authority</th>
                <th className="px-6 py-3.5 text-left font-semibold text-slate-700">Email</th>
                <th className="px-6 py-3.5 text-left font-semibold text-slate-700">Documents</th>
                <th className="px-6 py-3.5 text-left font-semibold text-slate-700">Status</th>
                <th className="px-6 py-3.5 text-right font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {authorities.map((auth: any) => (
                <tr key={auth._id} className="hover:bg-slate-50/70 transition">
                  <td className="px-6 py-4 font-semibold text-[#0F172A]">{auth.name}</td>
                  <td className="px-6 py-4 text-slate-600">{auth.email}</td>
                  <td className="px-6 py-4">
                    {auth.authorityDocs && auth.authorityDocs[0] ? (
                      <a
                        href={auth.authorityDocs[0]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0D9488] hover:underline font-medium"
                      >
                        <FileText size={15} /> View Docs
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md border capitalize ${getStatusBadge(
                        auth.authorityVerified
                      )}`}
                    >
                      {auth.authorityVerified || "pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex justify-end gap-2">
                    {auth.authorityVerified === "pending" && (
                      <>
                        <button
                          onClick={() => handleVerify(auth._id, "approved")}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white transition"
                        >
                          <CheckCircle size={13} className="inline mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleVerify(auth._id, "rejected")}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition"
                        >
                          <XCircle size={13} className="inline mr-1" />
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:hidden space-y-4">
          {authorities.map((auth: any) => (
            <div key={auth._id} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0F172A] truncate">{auth.name}</h3>
                  <p className="text-xs text-slate-500 break-all">{auth.email}</p>
                </div>
                <span
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md border capitalize ${getStatusBadge(
                    auth.authorityVerified
                  )}`}
                >
                  {auth.authorityVerified || "pending"}
                </span>
              </div>

              {auth.authorityDocs && auth.authorityDocs[0] && (
                <a
                  href={auth.authorityDocs[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#0D9488] hover:underline font-medium text-xs mb-4"
                >
                  <FileText size={15} /> View Documents
                </a>
              )}

              {auth.authorityVerified === "pending" && (
                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => handleVerify(auth._id, "approved")}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg bg-[#0D9488] text-white"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleVerify(auth._id, "rejected")}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {authorities.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <FileText size={36} className="mx-auto text-slate-400 mb-3" />
            <h3 className="text-base font-bold text-[#0F172A] mb-1">No authorities to review</h3>
            <p className="text-sm text-slate-500">Check back later for new authority registrations.</p>
          </div>
        )}
      </main>
    </div>
  );
}
