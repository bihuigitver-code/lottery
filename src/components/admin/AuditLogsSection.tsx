"use client";

import { useState } from "react";
import { History, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { AdminAuditLogItem } from "@/components/admin/types";

export function AuditLogsSection({
  logs,
  loading,
}: {
  logs: AdminAuditLogItem[];
  loading: boolean;
}) {
  const [entityFilter, setEntityFilter] = useState("");

  const filtered = entityFilter
    ? logs.filter((l) => l.entityType === entityFilter)
    : logs;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Complete System Audit Log</h2>
        </div>
        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Entities</option>
          <option value="Winner">Winner Assignments</option>
          <option value="Ticket">Tickets</option>
          <option value="Lottery">Lottery Draws</option>
          <option value="User">Users</option>
          <option value="Admin">Admin Auth</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Admin</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Previous Data</th>
                <th className="px-5 py-3.5">New Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 align-top">
                    <td className="px-5 py-3.5 font-mono text-slate-500 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{log.adminEmail}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700 whitespace-nowrap">
                      {log.entityType}{" "}
                      <span className="font-mono text-slate-400">#{log.entityId.slice(0, 8)}</span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500 max-w-xs break-words">
                      {log.previousData ? JSON.stringify(log.previousData) : "—"}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-800 max-w-xs break-words">
                      {log.newData ? JSON.stringify(log.newData) : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
