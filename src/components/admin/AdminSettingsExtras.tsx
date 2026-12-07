"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ThumbsUp, Edit3, Trash2, Plus } from "lucide-react";
import type { Category } from "@/lib/types";

export function AdminCategoriesSection({
  categories,
  onRefresh,
  onNotify,
}: {
  categories: Array<Category & { isActive?: boolean }>;
  onRefresh: () => Promise<void>;
  onNotify: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    const d = await res.json();
    if (res.ok) {
      setName("");
      onNotify(`Category "${d.category.name}" added.`);
      await onRefresh();
    } else {
      onNotify(d.error || "Failed to add category.");
    }
  };

  const handleToggle = async (c: Category & { isActive?: boolean }) => {
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: c.isActive === false }),
    });
    if (res.ok) {
      onNotify(`Updated "${c.name}".`);
      await onRefresh();
    }
  };

  const handleRename = async (c: Category) => {
    const next = prompt("Edit category name:", c.name);
    if (!next || next.trim() === c.name) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: next.trim() }),
    });
    if (res.ok) {
      onNotify(`Renamed to "${next.trim()}".`);
      await onRefresh();
    }
  };

  const handleDelete = async (c: Category) => {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    const d = await res.json();
    if (res.ok) {
      onNotify(`Category "${c.name}" deleted.`);
      await onRefresh();
    } else {
      onNotify(d.error || "Cannot delete category.");
    }
  };

  const filtered = categories.filter(
    (c) => !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add Categories</span>
        </div>
        <form onSubmit={handleAdd} className="p-5 flex flex-wrap items-center gap-4">
          <label className="text-sm font-semibold text-gray-700 w-32">Categories:</label>
          <input
            type="text"
            required
            placeholder="Enter category name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded bg-[#E63900] hover:bg-[#cc3300] text-white text-sm font-semibold cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm">
          Category List
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-end">
            <input
              type="search"
              placeholder="Search category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded text-sm w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-gray-700 bg-gray-50">
                  <th className="py-2.5 px-3">S.No</th>
                  <th className="py-2.5 px-3">Categories Name</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3 text-gray-600">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-medium text-gray-800">{c.name}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(c)}
                          title={c.isActive === false ? "Activate" : "Active"}
                          className={`w-8 h-8 rounded-full text-white flex items-center justify-center cursor-pointer ${
                            c.isActive === false ? "bg-gray-400" : "bg-[#2E9B00]"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRename(c)}
                          title="Edit"
                          className="w-8 h-8 rounded-full bg-[#FF5CAD] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c)}
                          title="Delete"
                          className="w-8 h-8 rounded-full bg-[#E62E00] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminCouponsSection({ onNotify }: { onNotify: (m: string) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [discountText, setDiscountText] = useState("10%");
  const [minOrder, setMinOrder] = useState("100");
  const [usageLimit, setUsageLimit] = useState("1000");
  const [validRange, setValidRange] = useState("2026-01-01 - 2026-12-31");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/cms/coupons");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, discountText, minOrder, usageLimit, validRange }),
    });
    if (res.ok) {
      setCode("");
      onNotify("Coupon added.");
      await load();
    } else {
      const d = await res.json();
      onNotify(d.error || "Failed to add coupon.");
    }
  };

  const toggle = async (c: any) => {
    await fetch("/api/admin/cms/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    await load();
  };

  const del = async (id: number) => {
    if (!confirm("Delete this coupon?")) return;
    await fetch(`/api/admin/cms/coupons?id=${id}`, { method: "DELETE" });
    onNotify("Coupon deleted.");
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add Coupon</span>
        </div>
        <form onSubmit={handleAdd} className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            required
            placeholder="Code (e.g. 1STORDER)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <input
            type="text"
            required
            placeholder="Value (e.g. 10%)"
            value={discountText}
            onChange={(e) => setDiscountText(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <input
            type="number"
            placeholder="Min Order"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <input
            type="number"
            placeholder="Limit"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <input
            type="text"
            placeholder="Valid Dates"
            value={validRange}
            onChange={(e) => setValidRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#E63900] text-white text-sm font-semibold cursor-pointer"
          >
            Add Coupon
          </button>
        </form>
      </div>

      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm">
          Coupons List
        </div>
        <div className="p-4 overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Coupon Code</th>
                <th className="py-2.5 px-3">Coupon Value</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Minimum Order</th>
                <th className="py-2.5 px-3">Limit</th>
                <th className="py-2.5 px-3">Valid</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-gray-500">
                    No coupons created yet.
                  </td>
                </tr>
              ) : (
                items.map((c, idx) => (
                  <tr key={c.id}>
                    <td className="py-2.5 px-3">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold">{c.code}</td>
                    <td className="py-2.5 px-3">{c.discountText}</td>
                    <td className="py-2.5 px-3">{c.category}</td>
                    <td className="py-2.5 px-3">₹{c.minOrder}</td>
                    <td className="py-2.5 px-3">{c.usageLimit}</td>
                    <td className="py-2.5 px-3 text-xs">{c.validRange}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggle(c)}
                          className={`w-8 h-8 rounded-full text-white flex items-center justify-center cursor-pointer ${
                            c.isActive ? "bg-[#2E9B00]" : "bg-gray-400"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => del(c.id)}
                          className="w-8 h-8 rounded-full bg-[#E62E00] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

export function AdminServiceAreasSection({ onNotify }: { onNotify: (m: string) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [branchName, setBranchName] = useState("Vidyanagar");
  const [areaName, setAreaName] = useState("");
  const [minOrder, setMinOrder] = useState("300");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/cms/service-areas");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms/service-areas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchName, areaName, minOrder: Number(minOrder) }),
    });
    if (res.ok) {
      setAreaName("");
      onNotify("Service area added.");
      await load();
    }
  };

  const del = async (id: number) => {
    if (!confirm("Delete this service area?")) return;
    await fetch(`/api/admin/cms/service-areas?id=${id}`, { method: "DELETE" });
    onNotify("Service area deleted.");
    await load();
  };

  const filtered = items.filter(
    (a) => !search || a.areaName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Add Service Area</span>
        </div>
        <form onSubmit={handleAdd} className="p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Branch Name</label>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Area Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Arundelpet"
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Minimum Order (₹)</label>
            <input
              type="number"
              required
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded bg-[#E63900] text-white text-sm font-semibold cursor-pointer"
          >
            Add
          </button>
        </form>
      </div>

      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm">
          Service Areas
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-end">
            <input
              type="search"
              placeholder="Search area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded text-sm w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="py-2.5 px-3">S.No</th>
                  <th className="py-2.5 px-3">Branch Name</th>
                  <th className="py-2.5 px-3">Area Name</th>
                  <th className="py-2.5 px-3">Minimum Order</th>
                  <th className="py-2.5 px-3">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-500">
                      No service areas added yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((a, idx) => (
                    <tr key={a.id}>
                      <td className="py-2.5 px-3">{idx + 1}</td>
                      <td className="py-2.5 px-3">{a.branchName}</td>
                      <td className="py-2.5 px-3 font-medium">{a.areaName}</td>
                      <td className="py-2.5 px-3">₹{a.minOrder}</td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => del(a.id)}
                          className="w-8 h-8 rounded-full bg-[#E62E00] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
