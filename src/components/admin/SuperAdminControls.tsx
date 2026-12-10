"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Loader2, Power, Save, ShieldAlert } from "lucide-react";

interface AdminInfo {
  id: string;
  email: string;
  plainPassword: string | null;
  role: string;
  createdAt: string;
}

export function SuperAdminControls() {
  const [loading, setLoading] = useState(true);
  const [siteEnabled, setSiteEnabled] = useState(true);
  const [togglingSite, setTogglingSite] = useState(false);
  const [admins, setAdmins] = useState<AdminInfo[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/super-admin/settings", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ text: data.error || "Failed to load settings.", type: "error" });
        return;
      }
      setSiteEnabled(Boolean(data.siteEnabled));
      const list = (data.admins ?? []) as AdminInfo[];
      setAdmins(list);
      if (list.length > 0 && !selectedAdminId) {
        setSelectedAdminId(list[0].id);
        setEmail(list[0].email);
        setPassword(list[0].plainPassword ?? "");
      }
    } catch {
      setMessage({ text: "Network error loading super admin settings.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleSite = async () => {
    setTogglingSite(true);
    setMessage(null);
    try {
      const res = await fetch("/api/super-admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TOGGLE_SITE", siteEnabled: !siteEnabled }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ text: data.error || "Failed to toggle website status.", type: "error" });
        return;
      }
      setSiteEnabled(Boolean(data.siteEnabled));
      setMessage({
        text: data.siteEnabled
          ? "Website is now LIVE (ON)."
          : "Website is now OFF (all public & admin routes return 404).",
        type: "success",
      });
    } catch {
      setMessage({ text: "Network error while toggling website.", type: "error" });
    } finally {
      setTogglingSite(false);
    }
  };

  const handleUpdateAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAdminId) return;
    setSavingAdmin(true);
    setMessage(null);
    try {
      const res = await fetch("/api/super-admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_ADMIN",
          adminId: selectedAdminId,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ text: data.error || "Failed to update admin credentials.", type: "error" });
        return;
      }
      setMessage({ text: "Admin ID & password updated successfully.", type: "success" });
      await loadSettings();
    } catch {
      setMessage({ text: "Network error while updating admin.", type: "error" });
    } finally {
      setSavingAdmin(false);
    }
  };

  return (
    <div className="border-b border-slate-200 bg-slate-900 text-white lg:pl-64">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Super Admin Control Panel</h2>
              <p className="text-xs text-slate-400">
                Manage Admin credentials &amp; global website ON/OFF switch
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleSite}
            disabled={loading || togglingSite}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${
              siteEnabled
                ? "bg-rose-600 hover:bg-rose-500 text-white"
                : "bg-emerald-600 hover:bg-emerald-500 text-white"
            }`}
          >
            {togglingSite ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Power className="h-4 w-4" />
            )}
            {siteEnabled ? "Turn Website OFF (404)" : "Turn Website ON"}
          </button>
        </div>

        {message && (
          <div
            className={`mt-4 rounded-xl px-4 py-2.5 text-xs font-medium ${
              message.type === "success"
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30"
                : "bg-rose-500/20 text-rose-200 border border-rose-500/30"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Always-visible current Admin credentials */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              Current Admin Credentials (Always Visible)
            </div>
            {loading ? (
              <p className="mt-3 text-xs text-slate-400">Loading...</p>
            ) : admins.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">No admin accounts found.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {admins.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="text-slate-400">ID / Email: </span>
                      <span className="font-mono font-semibold text-white break-all">{a.email}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-slate-400">Password: </span>
                      <span className="font-mono font-semibold text-amber-300 break-all">
                        {a.plainPassword ?? "(not recorded yet — update below)"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Update Admin ID & Password */}
          <form
            onSubmit={handleUpdateAdmin}
            className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Change Admin ID &amp; Password
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingAdmin || !selectedAdminId}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 cursor-pointer"
              >
                {savingAdmin ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Update Admin
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
