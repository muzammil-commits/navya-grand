"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  Phone,
  ThumbsUp,
  Trash2,
  Plus,
  Check,
  Ban,
  Edit3,
  Info,
  X,
  FileText,
} from "lucide-react";
import type { Order, OrderStatus, Product } from "@/lib/types";

export interface CustomerRow {
  id: number;
  name: string;
  phone: string;
  email: string;
  isActive: boolean;
  defaultAddress: string;
  defaultCity: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export function AdminUsersSection({
  mode,
  customers,
  onRefresh,
  onNotify,
}: {
  mode: "active-users" | "pending-users";
  customers: CustomerRow[];
  onRefresh: () => Promise<void>;
  onNotify: (m: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(25);
  const [viewUser, setViewUser] = useState<CustomerRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newAddr, setNewAddr] = useState("");
  const [newActive, setNewActive] = useState(mode === "active-users");

  const list = useMemo(() => {
    const isPending = mode === "pending-users";
    return customers
      .filter((c) => (isPending ? !c.isActive : c.isActive))
      .filter(
        (c) =>
          !search ||
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search)
      )
      .slice(0, limit);
  }, [customers, mode, search, limit]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        phone: newPhone,
        email: newEmail,
        defaultAddress: newAddr,
        isActive: newActive,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setShowAdd(false);
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setNewAddr("");
      onNotify("User saved successfully.");
      await onRefresh();
    } else {
      onNotify(d.error || "Failed to add user.");
    }
  };

  const toggleActive = async (c: CustomerRow) => {
    const res = await fetch("/api/admin/cms/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    if (res.ok) {
      onNotify(c.isActive ? `${c.name} moved to Pending Users.` : `${c.name} activated!`);
      await onRefresh();
    }
  };

  const deleteUser = async (c: CustomerRow) => {
    if (!confirm(`Delete user "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/cms/customers?id=${c.id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify(`User "${c.name}" deleted.`);
      await onRefresh();
    }
  };

  const exportCsv = () => {
    const rows = [
      ["S.No", "User Name", "Mobile No", "Registered At", "Orders", "Total Spent"].join(","),
      ...list.map((c, idx) =>
        [
          idx + 1,
          `"${c.name}"`,
          c.phone,
          new Date(c.createdAt).toLocaleString("en-IN"),
          c.ordersCount,
          c.totalSpent,
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex flex-wrap items-center justify-between gap-2">
          <span>{mode === "active-users" ? "Users List" : "Users Pending List"}</span>
          <button
            type="button"
            onClick={() => {
              setNewActive(mode === "active-users");
              setShowAdd(true);
            }}
            className="px-3 py-1 rounded bg-white text-[#E63900] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add User</span>
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span>Show</span>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={200}>All</option>
              </select>
              <span>entries</span>
            </div>

            {mode === "pending-users" && (
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={exportCsv}
                  className="px-2.5 py-1 border border-gray-300 rounded bg-gray-50 hover:bg-gray-100 cursor-pointer"
                >
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 py-1 border border-gray-300 rounded bg-gray-50 hover:bg-gray-100 cursor-pointer"
                >
                  Print
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs">
              <span>Search:</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 rounded px-2.5 py-1 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="py-2.5 px-3">S.No</th>
                  <th className="py-2.5 px-3">User Name</th>
                  <th className="py-2.5 px-3">Mobile No</th>
                  <th className="py-2.5 px-3">Registered At</th>
                  <th className="py-2.5 px-3">No of Orders</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-gray-500">
                      No data available in table
                    </td>
                  </tr>
                ) : (
                  list.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 text-gray-600">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-medium text-gray-800">{c.name}</td>
                      <td className="py-2.5 px-3 text-gray-700">{c.phone}</td>
                      <td className="py-2.5 px-3 text-xs text-gray-600">
                        {new Date(c.createdAt).toLocaleString("en-IN")}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-[#E62E00] text-white text-xs font-bold">
                            {c.ordersCount}
                          </span>
                          <span className="px-2.5 py-0.5 rounded bg-[#2E9B00] text-white text-xs font-bold">
                            ₹{c.totalSpent}/-
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewUser(c)}
                            title="View Details"
                            className="w-8 h-8 rounded-full bg-[#F5A623] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={`tel:${c.phone}`}
                            title="Call User"
                            className="w-8 h-8 rounded-full bg-[#2E9B00] text-white flex items-center justify-center"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            title={c.isActive ? "Move to Pending" : "Activate User"}
                            className={`w-8 h-8 rounded-full text-white flex items-center justify-center cursor-pointer ${
                              c.isActive ? "bg-[#2E9B00]" : "bg-[#0288D1]"
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteUser(c)}
                            title="Delete User"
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

      {/* Add User Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddUser}
            className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden"
          >
            <div className="bg-[#E63900] text-white px-4 py-3 flex items-center justify-between font-semibold">
              <span>Add New User</span>
              <button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="tel"
                required
                placeholder="10-Digit Mobile No *"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <input
                type="text"
                placeholder="Address / Area"
                value={newAddr}
                onChange={(e) => setNewAddr(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={newActive}
                  onChange={(e) => setNewActive(e.target.checked)}
                />
                <span>Active User (uncheck for Pending Verification)</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded border text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-[#E63900] text-white text-xs font-semibold cursor-pointer"
                >
                  Save User
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* View User Modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-[#E63900] text-white px-4 py-3 flex items-center justify-between font-semibold">
              <span>User Details</span>
              <button type="button" onClick={() => setViewUser(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2 text-sm text-gray-700">
              <p><strong>Name:</strong> {viewUser.name}</p>
              <p><strong>Phone:</strong> {viewUser.phone}</p>
              <p><strong>Email:</strong> {viewUser.email || "—"}</p>
              <p><strong>Address:</strong> {viewUser.defaultAddress || "—"}</p>
              <p><strong>City:</strong> {viewUser.defaultCity}</p>
              <p><strong>Orders:</strong> {viewUser.ordersCount} (₹{viewUser.totalSpent})</p>
              <p><strong>Status:</strong> {viewUser.isActive ? "Active" : "Pending Verification"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminOrdersSection({
  mode,
  orders,
  products,
  onRefresh,
  onNotify,
}: {
  mode:
    | "new-orders"
    | "processing-orders"
    | "out-for-delivery"
    | "cancelled-orders"
    | "completed-orders"
    | "order-reports";
  orders: Order[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onNotify: (m: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(25);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [showAddOrder, setShowAddOrder] = useState(false);

  // Order Reports Filters
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");
  const [reportStatus, setReportStatus] = useState("all");

  // Add New Order state
  const [ordName, setOrdName] = useState("");
  const [ordPhone, setOrdPhone] = useState("");
  const [ordAddr, setOrdAddr] = useState("");
  const [ordType, setOrdType] = useState<"delivery" | "takeaway">("delivery");
  const [ordPay, setOrdPay] = useState<"cod" | "pickup" | "upi">("cod");
  const [ordItems, setOrdItems] = useState<Array<{ productId: number; quantity: number }>>([]);

  const filteredOrders = useMemo(() => {
    let base = orders;
    if (mode === "new-orders") {
      base = orders.filter((o) => o.orderStatus === "Order Placed");
    } else if (mode === "processing-orders") {
      base = orders.filter(
        (o) =>
          o.orderStatus === "Order Accepted" ||
          o.orderStatus === "Preparing" ||
          o.orderStatus === "Ready for Pickup"
      );
    } else if (mode === "out-for-delivery") {
      base = orders.filter((o) => o.orderStatus === "Out for Delivery");
    } else if (mode === "cancelled-orders") {
      base = orders.filter((o) => o.orderStatus === "Cancelled");
    } else if (mode === "completed-orders") {
      base = orders.filter((o) => o.orderStatus === "Delivered");
    } else if (mode === "order-reports") {
      base = orders.filter((o) => {
        if (reportStatus !== "all" && o.orderStatus !== reportStatus) return false;
        const dt = o.createdAt.slice(0, 10);
        if (reportFrom && dt < reportFrom) return false;
        if (reportTo && dt > reportTo) return false;
        return true;
      });
    }

    if (search) {
      const q = search.toLowerCase();
      base = base.filter(
        (o) =>
          o.orderRef.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.includes(q) ||
          o.address.toLowerCase().includes(q)
      );
    }
    return base.slice(0, limit);
  }, [orders, mode, search, limit, reportStatus, reportFrom, reportTo]);

  const updateStatus = async (orderId: number, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      onNotify(`Order updated to "${orderStatus}".`);
      setEditOrder(null);
      await onRefresh();
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ordItems.length === 0) {
      onNotify("Please add at least one dish.");
      return;
    }
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: ordName,
        phone: ordPhone,
        address: ordAddr,
        orderType: ordType,
        paymentMethod: ordPay,
        items: ordItems,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setShowAddOrder(false);
      setOrdName("");
      setOrdPhone("");
      setOrdAddr("");
      setOrdItems([]);
      onNotify(`Order ${d.order.orderRef} created!`);
      await onRefresh();
    } else {
      onNotify(d.error || "Failed to create order.");
    }
  };

  const addDishToNewOrder = (productId: number) => {
    setOrdItems((prev) => {
      const ex = prev.find((i) => i.productId === productId);
      if (ex) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const titleMap: Record<typeof mode, string> = {
    "new-orders": "New Orders List",
    "processing-orders": "Processing Orders List",
    "out-for-delivery": "Out for Delivery Orders List",
    "cancelled-orders": "Cancelled Orders List",
    "completed-orders": "Completed Orders List",
    "order-reports": "Reports",
  };

  return (
    <div className="space-y-4">
      {mode === "order-reports" && (
        <div className="bg-white rounded shadow-sm border border-gray-200 p-4 flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={reportFrom}
            onChange={(e) => setReportFrom(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <input
            type="date"
            value={reportTo}
            onChange={(e) => setReportTo(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <select
            value={reportStatus}
            onChange={(e) => setReportStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded text-sm min-w-[160px]"
          >
            <option value="all">All</option>
            <option value="Order Placed">New / Pending</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button
            type="button"
            onClick={onRefresh}
            className="px-6 py-2 rounded bg-[#E63900] text-white text-sm font-semibold cursor-pointer"
          >
            Submit
          </button>
        </div>
      )}

      <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex flex-wrap items-center justify-between gap-2">
          <span>{titleMap[mode]}</span>
          {mode === "new-orders" && (
            <button
              type="button"
              onClick={() => setShowAddOrder(true)}
              className="px-3 py-1 rounded bg-white text-[#E63900] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Order</span>
            </button>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span>Show</span>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>entries</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span>Search:</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 rounded px-2.5 py-1 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Order #</th>
                  {mode !== "order-reports" && <th className="py-2.5 px-3">Items</th>}
                  <th className="py-2.5 px-3">Amount</th>
                  {mode !== "order-reports" && <th className="py-2.5 px-3">Mode</th>}
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Area</th>
                  <th className="py-2.5 px-3">{mode === "order-reports" ? "Status" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-gray-500">
                      No data available in table
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o, idx) => (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 text-gray-600">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-gray-800">
                        {o.orderRef}
                        <span className="block text-[11px] text-gray-500 font-normal">
                          {o.customerName} ({o.phone})
                        </span>
                      </td>
                      {mode !== "order-reports" && (
                        <td className="py-2.5 px-3">{o.items.length}</td>
                      )}
                      <td className="py-2.5 px-3 font-semibold">₹{o.totalAmount}</td>
                      {mode !== "order-reports" && (
                        <td className="py-2.5 px-3 uppercase text-xs font-semibold">
                          {o.paymentMethod}
                        </td>
                      )}
                      <td className="py-2.5 px-3 text-xs text-gray-600">
                        {new Date(o.createdAt).toLocaleString("en-IN")}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-gray-700 max-w-[180px] truncate">
                        {o.address}
                      </td>
                      <td className="py-2.5 px-3">
                        {mode === "order-reports" ? (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2.5 py-1 rounded text-xs font-bold text-white ${
                                o.orderStatus === "Delivered"
                                  ? "bg-[#2E9B00]"
                                  : o.orderStatus === "Cancelled"
                                    ? "bg-[#E62E00]"
                                    : "bg-[#F5A623]"
                              }`}
                            >
                              {o.orderStatus}
                            </span>
                            <button
                              type="button"
                              onClick={() => setViewOrder(o)}
                              className="px-2.5 py-1 rounded bg-[#0288D1] text-white text-xs font-semibold cursor-pointer"
                            >
                              View
                            </button>
                          </div>
                        ) : mode === "completed-orders" ? (
                          <button
                            type="button"
                            onClick={() => setViewOrder(o)}
                            title="View Receipt"
                            className="w-8 h-8 rounded-full bg-[#2E9B00] text-white flex items-center justify-center cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewOrder(o)}
                              title="Order Info"
                              className="w-8 h-8 rounded-full bg-[#29B6F6] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditOrder(o)}
                              title="Change Status"
                              className="w-8 h-8 rounded-full bg-[#F5A623] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {o.orderStatus !== "Cancelled" && (
                              <button
                                type="button"
                                onClick={() => updateStatus(o.id, "Cancelled")}
                                title="Cancel Order"
                                className="w-8 h-8 rounded-full bg-[#E62E00] text-white flex items-center justify-center cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {o.orderStatus !== "Delivered" && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateStatus(
                                    o.id,
                                    o.orderStatus === "Order Placed"
                                      ? "Preparing"
                                      : o.orderStatus === "Preparing" ||
                                          o.orderStatus === "Order Accepted" ||
                                          o.orderStatus === "Ready for Pickup"
                                        ? "Out for Delivery"
                                        : "Delivered"
                                  )
                                }
                                title="Advance Order Stage"
                                className="w-8 h-8 rounded-full bg-[#2E9B00] text-white flex items-center justify-center cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Order Modal */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
            <div className="bg-[#E63900] text-white px-4 py-3 flex items-center justify-between font-semibold">
              <span>Order {viewOrder.orderRef}</span>
              <button type="button" onClick={() => setViewOrder(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <p><strong>Customer:</strong> {viewOrder.customerName} ({viewOrder.phone})</p>
              <p><strong>Address:</strong> {viewOrder.address} ({viewOrder.pincode})</p>
              <p><strong>Status:</strong> {viewOrder.orderStatus} • <strong>Payment:</strong> {viewOrder.paymentMethod.toUpperCase()} ({viewOrder.paymentStatus})</p>
              <div className="border-t pt-2 space-y-1">
                {viewOrder.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{i.quantity} × {i.name}</span>
                    <span className="font-semibold">₹{i.lineTotal}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Grand Total</span>
                <span>₹{viewOrder.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Status Modal */}
      {editOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full overflow-hidden">
            <div className="bg-[#E63900] text-white px-4 py-3 flex items-center justify-between font-semibold">
              <span>Update Status — {editOrder.orderRef}</span>
              <button type="button" onClick={() => setEditOrder(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {(
                [
                  "Order Placed",
                  "Order Accepted",
                  "Preparing",
                  "Ready for Pickup",
                  "Out for Delivery",
                  "Delivered",
                  "Cancelled",
                ] as OrderStatus[]
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateStatus(editOrder.id, st)}
                  className={`w-full text-left px-3 py-2 rounded text-sm font-semibold border cursor-pointer ${
                    editOrder.orderStatus === st
                      ? "bg-[#E63900] text-white border-[#E63900]"
                      : "bg-gray-50 hover:bg-gray-100 border-gray-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add New Order Modal */}
      {showAddOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateOrder}
            className="bg-white rounded-lg shadow-xl max-w-xl w-full overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="bg-[#E63900] text-white px-4 py-3 flex items-center justify-between font-semibold">
              <span>Add New Order</span>
              <button type="button" onClick={() => setShowAddOrder(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Customer Name *"
                  value={ordName}
                  onChange={(e) => setOrdName(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-Digit Phone *"
                  value={ordPhone}
                  onChange={(e) => setOrdPhone(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded"
                />
              </div>
              <input
                type="text"
                placeholder="Delivery Address / Area"
                value={ordAddr}
                onChange={(e) => setOrdAddr(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={ordType}
                  onChange={(e) => setOrdType(e.target.value as "delivery" | "takeaway")}
                  className="px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="delivery">Delivery</option>
                  <option value="takeaway">Takeaway</option>
                </select>
                <select
                  value={ordPay}
                  onChange={(e) => setOrdPay(e.target.value as "cod" | "pickup" | "upi")}
                  className="px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="cod">COD</option>
                  <option value="pickup">Pay at Pickup</option>
                  <option value="upi">UPI</option>
                </select>
              </div>
              <div className="border rounded p-3 space-y-2">
                <p className="font-semibold text-xs text-gray-700">Select Dishes:</p>
                <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addDishToNewOrder(p.id)}
                      className="text-left px-2.5 py-1.5 rounded bg-gray-50 hover:bg-orange-50 border border-gray-200 text-xs flex justify-between cursor-pointer"
                    >
                      <span className="truncate">{p.name}</span>
                      <span className="font-bold">₹{p.price}</span>
                    </button>
                  ))}
                </div>
                {ordItems.length > 0 && (
                  <div className="pt-2 border-t text-xs space-y-1">
                    {ordItems.map((i) => {
                      const prod = products.find((p) => p.id === i.productId);
                      return (
                        <div key={i.productId} className="flex justify-between">
                          <span>{i.quantity} × {prod?.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setOrdItems((prev) => prev.filter((x) => x.productId !== i.productId))
                            }
                            className="text-red-600 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddOrder(false)}
                  className="px-4 py-2 rounded border text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-[#E63900] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Order
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
