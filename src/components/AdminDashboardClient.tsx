"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  FileText,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Upload,
  CheckCircle2,
  Loader2,
  Mail,
  Shield,
  Menu as MenuIcon,
  X,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import type {
  BanquetEnquiry,
  Category,
  Order,
  Product,
  TableReservation,
} from "@/lib/types";
import { compressImageForUpload } from "@/lib/client-image";
import { AdminCmsPanel } from "./admin/AdminCmsPanel";
import { AdminOperationsPanel } from "./admin/AdminOperationsPanel";
import { AdminSecurityPanel } from "./admin/AdminSecurityPanel";

interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  paidRevenue: number;
  totalCustomers: number;
  tableReservations: number;
  pendingReservations: number;
  banquetEnquiries: number;
  newEnquiries: number;
  totalMenuItems: number;
  activeMenuItems: number;
  contactMessages: number;
  unreadContactMessages: number;
}

interface ChartPoint {
  date: string;
  orders: number;
  revenue: number;
}

type TabKey =
  | "dashboard"
  | "products"
  | "orders"
  | "bookings"
  | "messages"
  | "cms"
  | "security";

export function AdminDashboardClient({
  adminName,
  adminRole = "Super Admin",
}: {
  adminName: string;
  adminRole?: string;
  adminPermissions?: string[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // Analytics date filter
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartSeries, setChartSeries] = useState<ChartPoint[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [recentReservations, setRecentReservations] = useState<any[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [enquiries, setEnquiries] = useState<BanquetEnquiry[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  // Menu Management Filters & Form
  const [menuSearch, setMenuSearch] = useState("");
  const [menuCatFilter, setMenuCatFilter] = useState("all");
  const [menuVegFilter, setMenuVegFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [menuSort, setMenuSort] = useState<"default" | "price_asc" | "price_desc" | "name">("default");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodTelugu, setProdTelugu] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodCategory, setProdCategory] = useState("biryani");
  const [prodVegType, setProdVegType] = useState<"veg" | "non-veg">("non-veg");
  const [prodSpice, setProdSpice] = useState<"mild" | "medium" | "spicy" | "">("medium");
  const [prodDesc, setProdDesc] = useState("");
  const [prodImage, setProdImage] = useState("/images/dishes/chicken-biryani.png");
  const [prodAvailable, setProdAvailable] = useState(true);
  const [prodSignature, setProdSignature] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4500);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (dateFrom) qs.set("from", dateFrom);
      if (dateTo) qs.set("to", dateTo);

      // Load dashboard first so overview renders immediately, then secondary tabs in background
      const dashRes = await fetch(`/api/admin/dashboard?${qs.toString()}`);
      if (dashRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      const dash = await dashRes.json();
      setStats(dash.stats || null);
      setChartSeries(dash.chartSeries || []);
      setRecentOrders(dash.recentOrders || []);
      setRecentReservations(dash.recentReservations || []);
      setRecentEnquiries(dash.recentEnquiries || []);
      setRecentActivities(dash.recentActivities || []);
      setLoading(false);

      const [prodRes, ordRes, resRes, enqRes, msgRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/reservations"),
        fetch("/api/admin/banquet-enquiries"),
        fetch("/api/admin/contact-messages"),
      ]);
      const [prod, ord, resv, enq, msgs] = await Promise.all([
        prodRes.json(),
        ordRes.json(),
        resRes.json(),
        enqRes.json(),
        msgRes.json(),
      ]);

      setCategories(prod.categories || []);
      setProducts(prod.products || []);
      setOrders(ord.orders || []);
      setReservations(resv.reservations || []);
      setEnquiries(enq.enquiries || []);
      setMessages(msgs.messages || []);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, router]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProdName("");
    setProdTelugu("");
    setProdPrice("");
    setProdCategory(categories[0]?.slug || "biryani");
    setProdVegType("non-veg");
    setProdSpice("medium");
    setProdDesc("");
    setProdImage("/images/dishes/chicken-biryani.png");
    setProdAvailable(true);
    setProdSignature(false);
  };

  const startEditProduct = (p: Product & { teluguName?: string | null }) => {
    setEditingId(p.id);
    setProdName(p.name);
    setProdTelugu(p.teluguName || "");
    setProdPrice(String(p.price));
    setProdCategory(p.categorySlug);
    setProdVegType(p.vegType);
    setProdSpice(p.spiceLevel || "");
    setProdDesc(p.description);
    setProdImage(p.imageUrl);
    setProdAvailable(p.isAvailable);
    setProdSignature(p.isSignature);
    setActiveTab("products");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;
    setUploadingImg(true);
    try {
      const file = await compressImageForUpload(rawFile);
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setProdImage(data.imageUrl);
        showNotice("Dish image uploaded successfully.");
      } else {
        showNotice(data.error || "Image upload failed.");
      }
    } catch {
      showNotice("Network error during dish image upload.");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      teluguName: prodTelugu || null,
      price: Number(prodPrice),
      categorySlug: prodCategory,
      vegType: prodVegType,
      spiceLevel: prodSpice || null,
      description: prodDesc,
      imageUrl: prodImage,
      isAvailable: prodAvailable,
      isSignature: prodSignature,
    };

    const res = editingId
      ? await fetch(`/api/admin/products/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    const data = await res.json();
    if (!res.ok) {
      showNotice(data.error || "Failed to save dish.");
    } else {
      showNotice(editingId ? "Dish updated & synced." : "New dish added to menu.");
      resetProductForm();
      await loadAllData();
    }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    if (!confirm(`Permanently delete "${name}" from the menu?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showNotice(`"${name}" removed from menu.`);
      await loadAllData();
    }
  };

  const handleBulkAvailability = async (isAvailable: boolean) => {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, isAvailable }),
    });
    if (res.ok) {
      setSelectedIds([]);
      showNotice(`Updated availability for ${selectedIds.length} dish(es).`);
      await loadAllData();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewCategoryName("");
      showNotice(`Category "${data.category.name}" created.`);
      await loadAllData();
    } else {
      showNotice(data.error || "Unable to create category.");
    }
  };

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (menuCatFilter !== "all" && p.categorySlug !== menuCatFilter) return false;
      if (menuVegFilter !== "all" && p.vegType !== menuVegFilter) return false;
      if (
        menuSearch &&
        !p.name.toLowerCase().includes(menuSearch.toLowerCase()) &&
        !p.description.toLowerCase().includes(menuSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
    if (menuSort === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (menuSort === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (menuSort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, menuCatFilter, menuVegFilter, menuSearch, menuSort]);

  const maxChartRev = Math.max(1, ...chartSeries.map((c) => c.revenue));

  const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: "products", label: "Menu Management", icon: <UtensilsCrossed className="w-4 h-4" /> },
    { key: "orders", label: "Orders", icon: <ShoppingBag className="w-4 h-4" /> },
    { key: "bookings", label: "Reservations & Banquet", icon: <CalendarDays className="w-4 h-4" /> },
    { key: "messages", label: "Contact Messages", icon: <Mail className="w-4 h-4" /> },
    { key: "cms", label: "Website CMS", icon: <FileText className="w-4 h-4" /> },
    { key: "security", label: "Customers, Logs & Users", icon: <Shield className="w-4 h-4" /> },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#3D050C] text-[#F8EEDB]">
      <div className="p-5 border-b border-[#D4A143]/25">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#ECC572] font-semibold">
          Navya Grand CMS
        </p>
        <h2 className="font-display text-lg font-bold text-white mt-0.5 truncate">
          {adminName}
        </h2>
        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5E0B15] text-[#ECC572] border border-[#D4A143]/40">
          {adminRole}
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setActiveTab(item.key);
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === item.key
                ? "bg-[#ECC572] text-[#3D050C] shadow-sm"
                : "text-[#F8EEDB]/90 hover:bg-[#5E0B15]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-[#D4A143]/25 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#5E0B15] hover:bg-[#7A1C1C] text-xs font-semibold text-[#ECC572]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Live Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-semibold text-white cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF7EC] flex flex-col lg:flex-row">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#D4A143]/30">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 w-72 z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#D4A143]/35 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/40 text-[#5E0B15]"
              aria-label="Open menu"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#3D050C]">
                {NAV_ITEMS.find((n) => n.key === activeTab)?.label}
              </h1>
              <p className="text-xs text-[#664941]">
                MySQL + Prisma Live Restaurant Management
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab === "dashboard" && (
              <div className="flex items-center gap-1.5 text-xs">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/45"
                  aria-label="From date"
                />
                <span className="text-[#664941]">to</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/45"
                  aria-label="To date"
                />
              </div>
            )}
            <button
              type="button"
              onClick={loadAllData}
              className="px-3.5 py-1.5 rounded-full bg-[#FDF7EC] border border-[#D4A143]/50 text-xs font-semibold text-[#5E0B15] inline-flex items-center gap-1.5 hover:bg-[#F6EAD4] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
          {notice && (
            <>
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2 shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{notice}</span>
              </div>
              <div className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-2xl bg-[#3D050C] text-[#F8EEDB] border border-[#D4A143] shadow-2xl text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#ECC572] shrink-0" />
                <span>{notice}</span>
              </div>
            </>
          )}

          {loading && !stats ? (
            <div className="py-16 text-center text-[#664941] flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#5E0B15]" />
              <span>Loading database analytics...</span>
            </div>
          ) : (
            <>
              {/* DASHBOARD OVERVIEW */}
              {activeTab === "dashboard" && stats && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                    {[
                      { label: "Total Orders", value: stats.totalOrders },
                      { label: "Today's Orders", value: stats.todayOrders },
                      { label: "Pending Orders", value: stats.pendingOrders },
                      { label: "Completed Orders", value: stats.completedOrders },
                      { label: "Total Revenue", value: `₹${stats.totalRevenue}` },
                      { label: "Today's Revenue", value: `₹${stats.todayRevenue}` },
                      { label: "Total Customers", value: stats.totalCustomers },
                      { label: "Table Reservations", value: stats.tableReservations },
                      { label: "Pending Reservations", value: stats.pendingReservations },
                      { label: "Banquet Enquiries", value: stats.banquetEnquiries },
                      { label: "Total Menu Items", value: stats.totalMenuItems },
                      { label: "Active Menu Items", value: stats.activeMenuItems },
                      { label: "Contact Messages", value: stats.contactMessages },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white/95 rounded-2xl border border-[#D4A143]/40 p-4 shadow-xs"
                      >
                        <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8B1524]">
                          {card.label}
                        </p>
                        <p className="font-display text-2xl font-bold text-[#3D050C] mt-1">
                          {card.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 7-Day Revenue & Order Chart */}
                  <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-4">
                    <h2 className="font-display text-lg font-bold text-[#3D050C]">
                      7-Day Orders &amp; Revenue Overview
                    </h2>
                    <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
                      {chartSeries.map((pt) => {
                        const pct = Math.max(6, Math.round((pt.revenue / maxChartRev) * 100));
                        return (
                          <div key={pt.date} className="flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[10px] font-bold text-[#5E0B15]">
                              ₹{pt.revenue}
                            </span>
                            <div
                              className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#5E0B15] to-[#D4A143]"
                              style={{ height: `${pct}%` }}
                              title={`${pt.date}: ${pt.orders} orders, ₹${pt.revenue}`}
                            />
                            <span className="text-[10px] text-[#664941]">
                              {pt.date.slice(5)} ({pt.orders})
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recent Feeds */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3">
                      <h3 className="font-display text-lg font-bold text-[#3D050C]">
                        Recent Orders
                      </h3>
                      {recentOrders.length === 0 ? (
                        <p className="text-sm text-[#664941]">No orders placed yet.</p>
                      ) : (
                        <div className="divide-y divide-[#D4A143]/25">
                          {recentOrders.map((o) => (
                            <div key={o.id} className="py-2.5 flex justify-between text-sm">
                              <div>
                                <p className="font-semibold text-[#3D050C]">
                                  {o.orderRef} • {o.customerName}
                                </p>
                                <p className="text-xs text-[#664941]">
                                  {o.orderStatus} • ₹{o.totalAmount}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveTab("orders")}
                                className="text-xs font-semibold text-[#5E0B15] underline cursor-pointer"
                              >
                                Manage
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3">
                      <h3 className="font-display text-lg font-bold text-[#3D050C]">
                        Recent Reservations &amp; Banquet Enquiries
                      </h3>
                      {recentReservations.length === 0 && recentEnquiries.length === 0 ? (
                        <p className="text-sm text-[#664941]">No bookings or enquiries yet.</p>
                      ) : (
                        <div className="divide-y divide-[#D4A143]/25 text-sm">
                          {recentReservations.map((r) => (
                            <div key={`r-${r.id}`} className="py-2 flex justify-between">
                              <span>
                                <strong>{r.reservationRef}</strong> • {r.customerName} ({r.guestCount} guests)
                              </span>
                              <span className="text-xs font-semibold text-[#8B1524]">{r.status}</span>
                            </div>
                          ))}
                          {recentEnquiries.map((e) => (
                            <div key={`e-${e.id}`} className="py-2 flex justify-between">
                              <span>
                                <strong>{e.enquiryRef}</strong> • {e.customerName} ({e.eventType})
                              </span>
                              <span className="text-xs font-semibold text-[#8B1524]">{e.status}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Admin Activity */}
                  <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3">
                    <h3 className="font-display text-lg font-bold text-[#3D050C]">
                      Recent Admin Activities
                    </h3>
                    {recentActivities.length === 0 ? (
                      <p className="text-sm text-[#664941]">No admin actions logged yet.</p>
                    ) : (
                      <div className="divide-y divide-[#D4A143]/20 text-xs">
                        {recentActivities.map((a) => (
                          <div key={a.id} className="py-2 flex justify-between">
                            <span>
                              <strong>@{a.adminUsername}</strong> performed{" "}
                              <strong>{a.action}</strong> on <strong>{a.module}</strong>
                            </span>
                            <span className="text-[#664941]">
                              {new Date(a.createdAt).toLocaleString("en-IN")}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* MENU MANAGEMENT */}
              {activeTab === "products" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleSaveProduct}
                    className="lg:col-span-5 bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3.5"
                  >
                    <h2 className="font-display text-xl font-bold text-[#3D050C]">
                      {editingId ? "Edit Menu Dish" : "Add New Dish"}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Dish Name *"
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Telugu Name (optional)"
                        value={prodTelugu}
                        onChange={(e) => setProdTelugu(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="Price (₹) *"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                      />
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={prodSpice}
                        onChange={(e) =>
                          setProdSpice(e.target.value as "mild" | "medium" | "spicy" | "")
                        }
                        className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                      >
                        <option value="">No Spice Tag</option>
                        <option value="mild">Mild</option>
                        <option value="medium">Medium</option>
                        <option value="spicy">Spicy</option>
                      </select>
                    </div>

                    <div className="flex gap-4 text-sm">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="radio"
                          checked={prodVegType === "non-veg"}
                          onChange={() => setProdVegType("non-veg")}
                        />
                        <span>Non-Veg</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="radio"
                          checked={prodVegType === "veg"}
                          onChange={() => setProdVegType("veg")}
                        />
                        <span>Vegetarian</span>
                      </label>
                    </div>

                    <textarea
                      rows={3}
                      placeholder="Dish description..."
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                    />

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={prodImage}
                          alt="Preview"
                          className="w-14 h-14 rounded-xl object-cover border border-[#D4A143]/40 bg-[#F6EAD4]"
                        />
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/50 text-xs font-semibold text-[#5E0B15] cursor-pointer">
                          {uploadingImg ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        placeholder="Or paste image URL"
                        value={prodImage}
                        onChange={(e) => setProdImage(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/40 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={prodAvailable}
                          onChange={(e) => setProdAvailable(e.target.checked)}
                        />
                        <span>Available for Order</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={prodSignature}
                          onChange={(e) => setProdSignature(e.target.checked)}
                        />
                        <span>Signature / Featured Dish</span>
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="btn-maroon flex-1 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{editingId ? "Update Dish" : "Add Dish"}</span>
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetProductForm}
                          className="px-4 py-2.5 rounded-full border border-[#D4A143] text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#D4A143]/30 space-y-2">
                      <p className="text-xs font-bold uppercase text-[#8B1524]">
                        Add New Category
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Mocktails"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                        />
                        <button
                          type="button"
                          onClick={handleCreateCategory}
                          className="px-4 py-2 rounded-xl bg-[#5E0B15] text-white text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </form>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-4 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="search"
                          placeholder="Search dishes..."
                          value={menuSearch}
                          onChange={(e) => setMenuSearch(e.target.value)}
                          className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-xs"
                        />
                        <select
                          value={menuCatFilter}
                          onChange={(e) => setMenuCatFilter(e.target.value)}
                          className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-xs"
                        >
                          <option value="all">All Categories</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.slug}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={menuVegFilter}
                          onChange={(e) => setMenuVegFilter(e.target.value as any)}
                          className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-xs"
                        >
                          <option value="all">Veg &amp; Non-Veg</option>
                          <option value="veg">Veg Only</option>
                          <option value="non-veg">Non-Veg Only</option>
                        </select>
                        <select
                          value={menuSort}
                          onChange={(e) => setMenuSort(e.target.value as any)}
                          className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-xs"
                        >
                          <option value="default">Sort: Default</option>
                          <option value="name">Sort: Name</option>
                          <option value="price_asc">Price: Low to High</option>
                          <option value="price_desc">Price: High to Low</option>
                        </select>
                      </div>

                      {selectedIds.length > 0 && (
                        <div className="flex items-center gap-2 pt-1 text-xs">
                          <span className="font-semibold text-[#5E0B15]">
                            {selectedIds.length} selected:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleBulkAvailability(true)}
                            className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold cursor-pointer"
                          >
                            Mark Available
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBulkAvailability(false)}
                            className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold cursor-pointer"
                          >
                            Mark Unavailable
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-4 space-y-2.5">
                      <h2 className="font-display text-lg font-bold text-[#3D050C]">
                        Menu Items ({filteredProducts.length})
                      </h2>
                      <div className="divide-y divide-[#D4A143]/25">
                        {filteredProducts.map((p) => (
                          <div
                            key={p.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(p.id)}
                                onChange={(e) =>
                                  setSelectedIds((prev) =>
                                    e.target.checked
                                      ? [...prev, p.id]
                                      : prev.filter((id) => id !== p.id)
                                  )
                                }
                              />
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#F6EAD4]"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-sm text-[#3D050C] truncate">
                                  {p.name}
                                </p>
                                <p className="text-xs text-[#664941]">
                                  ₹{p.price} • {p.categorySlug} •{" "}
                                  <span
                                    className={
                                      p.isAvailable ? "text-emerald-700" : "text-red-700"
                                    }
                                  >
                                    {p.isAvailable ? "Available" : "Unavailable"}
                                  </span>
                                  {p.isSignature ? " • ★ Signature" : ""}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditProduct(p)}
                                className="p-2 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40 text-[#5E0B15] cursor-pointer"
                                title="Edit dish"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                className="p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                                title="Delete dish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ORDERS */}
              {activeTab === "orders" && (
                <AdminOperationsPanel
                  mode="orders"
                  orders={orders}
                  reservations={reservations}
                  enquiries={enquiries}
                  messages={messages}
                  onRefresh={loadAllData}
                  onNotify={showNotice}
                />
              )}

              {/* RESERVATIONS & BANQUET ENQUIRIES */}
              {activeTab === "bookings" && (
                <AdminOperationsPanel
                  mode="bookings"
                  orders={orders}
                  reservations={reservations}
                  enquiries={enquiries}
                  messages={messages}
                  onRefresh={loadAllData}
                  onNotify={showNotice}
                />
              )}

              {/* CONTACT MESSAGES */}
              {activeTab === "messages" && (
                <AdminOperationsPanel
                  mode="messages"
                  orders={orders}
                  reservations={reservations}
                  enquiries={enquiries}
                  messages={messages}
                  onRefresh={loadAllData}
                  onNotify={showNotice}
                />
              )}

              {/* WEBSITE CMS */}
              {activeTab === "cms" && <AdminCmsPanel onNotify={showNotice} />}

              {/* CUSTOMERS, LOGS & USERS */}
              {activeTab === "security" && <AdminSecurityPanel onNotify={showNotice} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
