"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Shield, History, UserPlus, Loader2 } from "lucide-react";

interface Props {
  onNotify: (msg: string) => void;
}

export function AdminSecurityPanel({ onNotify }: Props) {
  const [subTab, setSubTab] = useState<"logs" | "users" | "customers">("logs");
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState<number>(2);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const mod =
        subTab === "logs"
          ? "activity-logs"
          : subTab === "users"
            ? "users"
            : "customers";
      const res = await fetch(`/api/admin/cms/${mod}`);
      if (res.ok) {
        const data = await res.json();
        if (subTab === "logs") setLogs(data.items || []);
        else if (subTab === "users") {
          setUsers(data.items || []);
          setRoles(data.roles || []);
          if (data.roles?.[0]?.id) setRoleId(data.roles[0].id);
        } else {
          setCustomers(data.items || []);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [subTab]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, fullName, password, roleId }),
    });
    const data = await res.json();
    if (res.ok) {
      setUsername("");
      setFullName("");
      setPassword("");
      onNotify("Admin staff account created.");
      await load();
    } else {
      onNotify(data.error || "Failed to create admin user.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab("logs")}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
            subTab === "logs"
              ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15]"
              : "bg-white text-[#3D050C] border-[#D4A143]/40"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Activity Logs</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("customers")}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
            subTab === "customers"
              ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15]"
              : "bg-white text-[#3D050C] border-[#D4A143]/40"
          }`}
        >
          <span>Customers</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("users")}
          className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
            subTab === "users"
              ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15]"
              : "bg-white text-[#3D050C] border-[#D4A143]/40"
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Admin Users &amp; Roles</span>
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-[#664941] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading...</span>
        </div>
      ) : subTab === "logs" ? (
        <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 overflow-x-auto">
          <h3 className="font-display text-lg font-bold text-[#3D050C] mb-3">
            Admin Audit Trail ({logs.length})
          </h3>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#D4A143]/30 text-[#8B1524] uppercase">
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Admin</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Module</th>
                <th className="py-2">Record ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4A143]/20">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-3 text-[#664941]">
                    {new Date(l.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="py-2 pr-3 font-semibold text-[#3D050C]">{l.adminUsername}</td>
                  <td className="py-2 pr-3">
                    <span className="px-2 py-0.5 rounded-full bg-[#FDF7EC] border border-[#D4A143]/40 font-semibold">
                      {l.action}
                    </span>
                  </td>
                  <td className="py-2 pr-3">{l.module}</td>
                  <td className="py-2 font-mono">{l.recordId || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : subTab === "customers" ? (
        <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 overflow-x-auto">
          <h3 className="font-display text-lg font-bold text-[#3D050C] mb-3">
            Customer Directory ({customers.length})
          </h3>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#D4A143]/30 text-[#8B1524] uppercase">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Phone</th>
                <th className="py-2 pr-3">Orders</th>
                <th className="py-2 pr-3">Reservations</th>
                <th className="py-2">Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4A143]/20">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-2 pr-3 font-semibold text-[#3D050C]">{c.name}</td>
                  <td className="py-2 pr-3">{c.phone}</td>
                  <td className="py-2 pr-3">{c._count?.orders ?? 0}</td>
                  <td className="py-2 pr-3">{c._count?.reservations ?? 0}</td>
                  <td className="py-2">{c._count?.enquiries ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateUser}
            className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3"
          >
            <h3 className="font-display text-lg font-bold text-[#3D050C] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#5E0B15]" />
              <span>Create Staff Admin Account</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Password (8+ chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              />
              <select
                value={roleId}
                onChange={(e) => setRoleId(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="btn-maroon px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              Create Admin User
            </button>
          </form>

          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5">
            <h3 className="font-display text-lg font-bold text-[#3D050C] mb-3">
              Staff Accounts ({users.length})
            </h3>
            <div className="divide-y divide-[#D4A143]/25">
              {users.map((u) => (
                <div key={u.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#3D050C]">
                      {u.fullName} (@{u.username})
                    </p>
                    <p className="text-xs text-[#664941]">Role: {u.role?.name}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
