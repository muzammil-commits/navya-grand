"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Clock,
  XCircle,
  CheckSquare,
  Truck,
  Calendar,
  Tag,
  Settings,
  MessageSquare,
  History,
  ChevronDown,
  ChevronRight,
  LogOut,
  Mail,
  Bell,
  Volume2,
  VolumeX,
  Menu as MenuIcon,
  ArrowRight,
  Plus,
  Edit3,
  Trash2,
  Upload,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import type {
  BanquetEnquiry,
  Category,
  Order,
  Product,
  TableReservation,
} from "@/lib/types";
import { compressImageForUpload } from "@/lib/client-image";
import { playOrderBuzzSound } from "@/lib/admin-sound";
import { AdminCmsPanel } from "./admin/AdminCmsPanel";
import { AdminOperationsPanel } from "./admin/AdminOperationsPanel";
import { AdminSecurityPanel } from "./admin/AdminSecurityPanel";
import {
  AdminCategoriesSection,
  AdminCouponsSection,
  AdminServiceAreasSection,
} from "./admin/AdminSettingsExtras";
import {
  AdminOrdersSection,
  AdminUsersSection,
  type CustomerRow,
} from "./admin/AdminUsersAndOrders";

type AdminRoute =
  | "dashboard"
  | "active-users"
  | "pending-users"
  | "new-orders"
  | "processing-orders"
  | "out-for-delivery"
  | "cancelled-orders"
  | "completed-orders"
  | "order-reports"
  | "item-reports"
  | "managers"
  | "categories"
  | "add-item"
  | "view-items"
  | "coupons"
  | "service-areas"
  | "website-cms"
  | "feedback"
  | "bookings"
  | "active-log";

interface OrderBucket {
  totalOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  completedOrders: number;
  codCount: number;
  codAmount: number;
  onlineCount: number;
  onlineAmount: number;
  totalAmount: number;
}

export function AdminDashboardClient({
  adminName,
}: {
  adminName: string;
  adminRole?: string;
  adminPermissions?: string[];
}) {
  const router = useRouter();
  const [route, setRoute] = useState<AdminRoute>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [itemsSubOpen, setItemsSubOpen] = useState(false);

  const [notice, setNotice] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newOrderAlert, setNewOrderAlert] = useState<string | null>(null);
  const lastKnownOrderIdRef = useRef<number | null>(null);

  // Dashboard state
  const [dashData, setDashData] = useState<{
    orderDetails: {
      today: OrderBucket;
      month: OrderBucket;
      year: OrderBucket;
      allYears: OrderBucket;
    };
    customerDetails: {
      today: number;
      month: number;
      year: number;
      total: number;
      active: number;
      pending: number;
    };
    badges: {
      newOrders: number;
      processingOrders: number;
      outForDelivery: number;
      unreadMessages: number;
    };
    monthlyOrders: Array<{ month: string; total: number; completed: number }>;
    monthlyUsers: Array<{ month: string; joined: number }>;
  } | null>(null);

  // Cached operational lists (instant tab switching)
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [itemReports, setItemReports] = useState<any[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [enquiries, setEnquiries] = useState<BanquetEnquiry[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  // Add / Edit Item form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodSpecial, setProdSpecial] = useState(false);
  const [prodCategory, setProdCategory] = useState("biryani");
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodVegType, setProdVegType] = useState<"veg" | "non-veg">("veg");
  const [prodImage, setProdImage] = useState("/images/dishes/chicken-biryani.png");
  const [prodDesc, setProdDesc] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4500);
  }, []);

  const loadDashboardAndCore = useCallback(async () => {
    const dashRes = await fetch("/api/admin/dashboard");
    if (dashRes.status === 401) {
      router.push("/admin/login");
      return;
    }
    const dash = await dashRes.json();
    setDashData(dash);

    // Fetch orders, customers, products in parallel in background
    const [ordRes, custRes, prodRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/cms/customers"),
      fetch("/api/admin/products"),
    ]);
    const [ord, cust, prod] = await Promise.all([
      ordRes.json(),
      custRes.json(),
      prodRes.json(),
    ]);
    const ordList: Order[] = ord.orders || [];
    setOrders(ordList);
    if (ordList.length > 0 && lastKnownOrderIdRef.current === null) {
      lastKnownOrderIdRef.current = Math.max(...ordList.map((o) => o.id));
    }
    setCustomers(cust.items || []);
    setCategories(prod.categories || []);
    setProducts(prod.products || []);
  }, [router]);

  const loadSecondary = useCallback(async () => {
    const [repRes, resRes, enqRes, msgRes] = await Promise.all([
      fetch("/api/admin/cms/item-reports"),
      fetch("/api/admin/reservations"),
      fetch("/api/admin/banquet-enquiries"),
      fetch("/api/admin/contact-messages"),
    ]);
    const [rep, resv, enq, msgs] = await Promise.all([
      repRes.json(),
      resRes.json(),
      enqRes.json(),
      msgRes.json(),
    ]);
    setItemReports(rep.items || []);
    setReservations(resv.reservations || []);
    setEnquiries(enq.enquiries || []);
    setMessages(msgs.messages || []);
  }, []);

  useEffect(() => {
    loadDashboardAndCore().then(() => loadSecondary());
  }, [loadDashboardAndCore, loadSecondary]);

  // Real-time 8-second new-order buzz poller
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/admin/orders?summary=1");
        if (!res.ok) return;
        const data = await res.json();
        const latestId = data.latestOrder?.id;
        if (
          typeof latestId === "number" &&
          lastKnownOrderIdRef.current !== null &&
          latestId > lastKnownOrderIdRef.current
        ) {
          lastKnownOrderIdRef.current = latestId;
          if (soundEnabled) {
            playOrderBuzzSound();
          }
          setNewOrderAlert(
            `New Order ${data.latestOrder.orderRef} from ${data.latestOrder.customerName} (₹${data.latestOrder.totalAmount})!`
          );
          loadDashboardAndCore();
        } else if (typeof latestId === "number" && lastKnownOrderIdRef.current === null) {
          lastKnownOrderIdRef.current = latestId;
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 20000);
    return () => clearInterval(timer);
  }, [soundEnabled, loadDashboardAndCore]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleDishUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    setUploadingImg(true);
    try {
      const file = await compressImageForUpload(raw);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setProdImage(data.imageUrl);
        showNotice("Dish image uploaded!");
      } else {
        showNotice(data.error || "Upload failed.");
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      price: Number(prodPrice),
      categorySlug: prodCategory,
      vegType: prodVegType,
      description: prodDesc,
      imageUrl: prodImage,
      isSignature: prodSpecial,
      isAvailable: true,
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
    if (res.ok) {
      showNotice(editingId ? "Item updated!" : "New item added to menu!");
      setEditingId(null);
      setProdName("");
      setProdPrice("");
      setProdDesc("");
      setProdSpecial(false);
      await loadDashboardAndCore();
      setRoute("view-items");
    } else {
      const d = await res.json();
      showNotice(d.error || "Failed to save item.");
    }
  };

  const handleDeleteDish = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      showNotice(`"${p.name}" deleted.`);
      await loadDashboardAndCore();
    }
  };

  const goTo = (r: AdminRoute) => {
    setRoute(r);
    setMobileMenuOpen(false);
  };

  const navBtn = (r: AdminRoute, label: string, icon: React.ReactNode, badge?: number) => (
    <button
      type="button"
      onClick={() => goTo(r)}
      className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
        route === r
          ? "bg-[#22262A] text-white border-l-4 border-[#E63900]"
          : "text-gray-300 hover:bg-[#363B42] hover:text-white"
      }`}
    >
      <span className="flex items-center gap-3">
        {icon}
        <span>{label}</span>
      </span>
      {badge !== undefined && badge > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-[#E62E00] text-white text-[10px] font-bold">
          {badge}
        </span>
      )}
    </button>
  );

  const Sidebar = (
    <div className="flex flex-col h-full bg-[#2D3238] text-gray-200 select-none">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-center border-b border-gray-700/60 bg-[#262A2F]">
        <span className="font-display text-xl font-bold text-[#E63900] tracking-wide">
          Navya Grand
        </span>
      </div>

      {/* Admin Avatar */}
      <div className="py-5 px-4 flex flex-col items-center border-b border-gray-700/60">
        <div className="w-14 h-14 rounded-full bg-[#1F2327] border-2 border-[#E63900] flex items-center justify-center font-display text-lg font-bold text-[#E63900]">
          NG
        </div>
        <p className="mt-2 text-xs font-bold uppercase tracking-wider text-white">
          {adminName}
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-2">
        <p className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">
          MAIN NAVIGATION
        </p>

        {navBtn("dashboard", "Dashboard", <LayoutDashboard className="w-4 h-4" />)}
        {navBtn("active-users", "Active Users", <Users className="w-4 h-4" />)}
        {navBtn(
          "pending-users",
          "Pending Users",
          <Users className="w-4 h-4" />,
          dashData?.customerDetails.pending
        )}
        {navBtn(
          "new-orders",
          "New Orders",
          <ShoppingBag className="w-4 h-4" />,
          dashData?.badges.newOrders
        )}
        {navBtn(
          "processing-orders",
          "Processing Orders",
          <Clock className="w-4 h-4" />,
          dashData?.badges.processingOrders
        )}
        {navBtn(
          "out-for-delivery",
          "Out for Delivery",
          <Truck className="w-4 h-4" />,
          dashData?.badges.outForDelivery
        )}
        {navBtn("cancelled-orders", "Cancelled Orders", <XCircle className="w-4 h-4" />)}
        {navBtn("completed-orders", "Completed Orders", <CheckSquare className="w-4 h-4" />)}
        {navBtn("order-reports", "Order Reports", <Calendar className="w-4 h-4" />)}
        {navBtn("item-reports", "Item Reports", <Tag className="w-4 h-4" />)}

        {/* Settings Submenu */}
        <div>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium text-gray-300 hover:bg-[#363B42] hover:text-white cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </span>
            {settingsOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
          {settingsOpen && (
            <div className="bg-[#23272C] py-1 space-y-0.5 pl-4">
              {navBtn("managers", "Managers", <Users className="w-3.5 h-3.5" />)}
              {navBtn("categories", "Categories", <Tag className="w-3.5 h-3.5" />)}
              <button
                type="button"
                onClick={() => setItemsSubOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-2 text-xs text-gray-300 hover:text-white cursor-pointer"
              >
                <span>Items</span>
                {itemsSubOpen ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
              {itemsSubOpen && (
                <div className="pl-4 space-y-0.5">
                  {navBtn("add-item", "Add Item", <Plus className="w-3 h-3" />)}
                  {navBtn("view-items", "View Items", <Edit3 className="w-3 h-3" />)}
                </div>
              )}
              {navBtn("coupons", "Coupons", <Tag className="w-3.5 h-3.5" />)}
              {navBtn("service-areas", "Service Areas", <Truck className="w-3.5 h-3.5" />)}
              {navBtn("website-cms", "Sliders / Gallery / CMS", <LayoutDashboard className="w-3.5 h-3.5" />)}
            </div>
          )}
        </div>

        {navBtn(
          "feedback",
          "Feed Back",
          <MessageSquare className="w-4 h-4" />,
          dashData?.badges.unreadMessages
        )}
        {navBtn("bookings", "Table & Banquet", <Calendar className="w-4 h-4" />)}
        {navBtn("active-log", "Active Log", <History className="w-4 h-4" />)}
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-gray-700/60 space-y-1.5 bg-[#262A2F]">
        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded bg-[#363B42] hover:bg-[#434952] text-xs font-semibold text-gray-200"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded bg-[#E63900] hover:bg-[#cc3300] text-xs font-semibold text-white cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  const renderOrderCard = (
    title: string,
    headerColor: string,
    bucket?: OrderBucket
  ) => (
    <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
      <div
        className="px-4 py-2 text-white font-semibold text-sm"
        style={{ backgroundColor: headerColor }}
      >
        {title}
      </div>
      <div className="divide-y divide-gray-200 text-xs">
        {[
          ["Total Orders", bucket?.totalOrders ?? 0],
          ["Pending Orders", bucket?.pendingOrders ?? 0],
          ["Cancel Orders", bucket?.cancelledOrders ?? 0],
          ["Completed Orders", bucket?.completedOrders ?? 0],
          [`COD Amount (${bucket?.codCount ?? 0})`, `₹ ${(bucket?.codAmount ?? 0).toFixed(2)}`],
          [`Online / UPI (${bucket?.onlineCount ?? 0})`, `₹ ${(bucket?.onlineAmount ?? 0).toFixed(2)}`],
          ["Total Amount", `₹ ${(bucket?.totalAmount ?? 0).toFixed(2)}`],
        ].map(([k, v]) => (
          <div key={String(k)} className="px-4 py-2 flex justify-between text-gray-700">
            <span>{k}</span>
            <span className="font-semibold text-gray-900">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const maxMonthlyOrder = Math.max(
    5,
    ...(dashData?.monthlyOrders.map((m) => m.total) || [5])
  );
  const maxMonthlyUser = Math.max(
    5,
    ...(dashData?.monthlyUsers.map((m) => m.joined) || [5])
  );

  return (
    <div className="min-h-screen bg-[#EEF1F5] flex text-gray-800">
      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="sticky top-0 h-screen">{Sidebar}</div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 w-64 z-10">{Sidebar}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Admin Bar */}
        <header className="h-14 bg-white border-b border-gray-200 px-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileMenuOpen(true);
                else setSidebarOpen((v) => !v);
              }}
              className="p-2 rounded hover:bg-gray-100 text-gray-600 cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSoundEnabled((v) => !v);
                if (!soundEnabled) playOrderBuzzSound();
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                soundEnabled
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-gray-100 text-gray-600 border-gray-200"
              }`}
              title="Toggle New Order Buzz Sound"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? "Order Buzz: ON" : "Order Buzz: OFF"}</span>
            </button>
            <button
              type="button"
              onClick={playOrderBuzzSound}
              className="hidden sm:inline-flex px-2.5 py-1 rounded bg-orange-50 text-[#E63900] border border-orange-200 text-xs font-semibold cursor-pointer"
            >
              Test Buzz
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-[#E63900] hidden sm:inline">
              {adminName}
            </span>
            <button
              type="button"
              onClick={() => goTo("new-orders")}
              className="relative p-1.5 text-gray-600 hover:text-gray-900 cursor-pointer"
              title="New Orders"
            >
              <Bell className="w-5 h-5" />
              {(dashData?.badges.newOrders ?? 0) > 0 && (
                <span className="absolute -top-0.5 -right-0.5 px-1.5 rounded-full bg-[#2E9B00] text-white text-[10px] font-bold">
                  {dashData?.badges.newOrders}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => goTo("feedback")}
              className="relative p-1.5 text-gray-600 hover:text-gray-900 cursor-pointer"
              title="Messages"
            >
              <Mail className="w-5 h-5" />
              {(dashData?.badges.unreadMessages ?? 0) > 0 && (
                <span className="absolute -top-0.5 -right-0.5 px-1.5 rounded-full bg-[#E63900] text-white text-[10px] font-bold">
                  {dashData?.badges.unreadMessages}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => goTo("website-cms")}
              className="p-1.5 text-gray-600 hover:text-gray-900 cursor-pointer"
              title="CMS Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 flex-1 space-y-5">
          {newOrderAlert && (
            <div className="p-4 rounded-lg bg-[#E63900] text-white flex flex-wrap items-center justify-between gap-3 shadow-lg animate-pulse">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Bell className="w-5 h-5" />
                <span>{newOrderAlert}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewOrderAlert(null);
                    goTo("new-orders");
                  }}
                  className="px-3 py-1 rounded bg-white text-[#E63900] text-xs font-bold cursor-pointer"
                >
                  View New Orders
                </button>
                <button
                  type="button"
                  onClick={() => setNewOrderAlert(null)}
                  className="px-2 py-1 text-xs underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {notice && (
            <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg bg-[#2D3238] text-white border-l-4 border-[#E63900] shadow-xl text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E9B00]" />
              <span>{notice}</span>
            </div>
          )}

          {/* DASHBOARD */}
          {route === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-4 rounded shadow-sm border border-gray-200">
                <div>
                  <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
                  <p className="text-xs text-gray-500">Very detailed &amp; featured admin.</p>
                </div>
                <div className="text-xs text-gray-500">
                  Home / <span className="text-[#E63900] font-semibold">Dashboard</span>
                </div>
              </div>

              <h2 className="text-center text-lg font-bold tracking-widest text-[#E63900] uppercase">
                ORDER DETAILS
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {renderOrderCard("Today Orders", "#EC407A", dashData?.orderDetails.today)}
                {renderOrderCard("Month Orders", "#29B6F6", dashData?.orderDetails.month)}
                {renderOrderCard("Year Orders", "#66BB6A", dashData?.orderDetails.year)}
                {renderOrderCard("All Years", "#43A047", dashData?.orderDetails.allYears)}
              </div>

              {/* Order Reports Per Month Chart */}
              <div className="bg-white rounded shadow-sm border border-gray-200 p-5">
                <p className="text-center text-xs font-bold text-gray-700">
                  Order Reports <span className="block font-normal text-gray-500">Per Month</span>
                </p>
                <div className="mt-4 grid grid-cols-12 gap-2 items-end h-44 pt-4 border-b border-gray-200 pb-2">
                  {(dashData?.monthlyOrders || []).map((m) => {
                    const totalH = Math.max(4, Math.round((m.total / maxMonthlyOrder) * 100));
                    const compH = Math.max(2, Math.round((m.completed / maxMonthlyOrder) * 100));
                    return (
                      <div key={m.month} className="flex flex-col items-center gap-1 h-full justify-end">
                        <div className="flex items-end gap-1 h-full w-full justify-center">
                          <div
                            className="w-3 bg-[#0077C2] rounded-t"
                            style={{ height: `${totalH}%` }}
                            title={`${m.month} Total: ${m.total}`}
                          />
                          <div
                            className="w-3 bg-[#2E9B6E] rounded-t"
                            style={{ height: `${compH}%` }}
                            title={`${m.month} Completed: ${m.completed}`}
                          />
                        </div>
                        <span className="text-[10px] text-gray-600">{m.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <h2 className="text-center text-lg font-bold tracking-widest text-[#E63900] uppercase">
                CUSTOMER DETAILS
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: "Today Customers!",
                    val: dashData?.customerDetails.today ?? 0,
                    bg: "#EF5350",
                  },
                  {
                    label: "Month Customers!",
                    val: dashData?.customerDetails.month ?? 0,
                    bg: "#66BB6A",
                  },
                  {
                    label: "Year Customers!",
                    val: dashData?.customerDetails.year ?? 0,
                    bg: "#EC407A",
                  },
                  {
                    label: "Total Customers!",
                    val: dashData?.customerDetails.total ?? 0,
                    bg: "#29B6F6",
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden"
                  >
                    <div
                      className="p-4 text-white flex items-center justify-between"
                      style={{ backgroundColor: c.bg }}
                    >
                      <Users className="w-10 h-10 opacity-90" />
                      <div className="text-right">
                        <p className="text-2xl font-bold">{c.val}</p>
                        <p className="text-xs">{c.label}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => goTo("active-users")}
                      className="w-full px-4 py-2 text-xs font-semibold text-[#E63900] flex items-center justify-between hover:bg-gray-50 cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* User Reports Per Month Chart */}
              <div className="bg-white rounded shadow-sm border border-gray-200 p-5">
                <p className="text-center text-xs font-bold text-gray-700">
                  User Reports <span className="block font-normal text-gray-500">Per Month</span>
                </p>
                <div className="mt-4 grid grid-cols-12 gap-2 items-end h-40 pt-4 border-b border-gray-200 pb-2">
                  {(dashData?.monthlyUsers || []).map((m) => {
                    const h = Math.max(4, Math.round((m.joined / maxMonthlyUser) * 100));
                    return (
                      <div key={m.month} className="flex flex-col items-center gap-1 h-full justify-end">
                        <div
                          className="w-4 bg-[#0077C2] rounded-t"
                          style={{ height: `${h}%` }}
                          title={`${m.month}: ${m.joined} customers`}
                        />
                        <span className="text-[10px] text-gray-600">{m.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {(route === "active-users" || route === "pending-users") && (
            <AdminUsersSection
              mode={route}
              customers={customers}
              onRefresh={loadDashboardAndCore}
              onNotify={showNotice}
            />
          )}

          {/* ORDERS & ORDER REPORTS */}
          {(route === "new-orders" ||
            route === "processing-orders" ||
            route === "out-for-delivery" ||
            route === "cancelled-orders" ||
            route === "completed-orders" ||
            route === "order-reports") && (
            <AdminOrdersSection
              mode={route}
              orders={orders}
              products={products}
              onRefresh={loadDashboardAndCore}
              onNotify={showNotice}
            />
          )}

          {/* ITEM REPORTS */}
          {route === "item-reports" && (
            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm">
                Items List
              </div>
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                      <th className="py-2.5 px-3">S.No</th>
                      <th className="py-2.5 px-3">Category Name</th>
                      <th className="py-2.5 px-3">Item Name</th>
                      <th className="py-2.5 px-3">Item Cost</th>
                      <th className="py-2.5 px-3">No of Time Ordered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {itemReports.map((r, idx) => (
                      <tr key={r.id}>
                        <td className="py-2.5 px-3">{idx + 1}</td>
                        <td className="py-2.5 px-3">{r.categoryName}</td>
                        <td className="py-2.5 px-3 font-medium">{r.itemName}</td>
                        <td className="py-2.5 px-3">₹ {r.itemCost} /-</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2.5 py-0.5 rounded bg-[#2E9B00] text-white text-xs font-bold">
                            {r.timesOrdered}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SETTINGS: CATEGORIES */}
          {route === "categories" && (
            <AdminCategoriesSection
              categories={categories}
              onRefresh={loadDashboardAndCore}
              onNotify={showNotice}
            />
          )}

          {/* SETTINGS: ADD ITEM */}
          {route === "add-item" && (
            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm">
                {editingId ? "Edit Item" : "Add Item"}
              </div>
              <form onSubmit={handleSaveItem} className="p-6 max-w-2xl space-y-4 text-sm">
                <div className="flex items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Special Item (Y/N)</label>
                  <input
                    type="checkbox"
                    checked={prodSpecial}
                    onChange={(e) => setProdSpecial(e.target.checked)}
                    className="w-5 h-5 accent-[#E63900]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Category *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Name *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Price *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Veg / Non Veg *</label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="radio"
                      checked={prodVegType === "veg"}
                      onChange={() => setProdVegType("veg")}
                    />
                    <span>Veg</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="radio"
                      checked={prodVegType === "non-veg"}
                      onChange={() => setProdVegType("non-veg")}
                    />
                    <span>Non Veg</span>
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="w-36 font-semibold text-gray-700">Image</label>
                  <div className="flex items-center gap-3 flex-1">
                    <img
                      src={prodImage}
                      alt="Preview"
                      className="w-12 h-12 rounded object-cover border"
                    />
                    <label className="px-3 py-2 border border-gray-300 rounded bg-gray-50 hover:bg-gray-100 cursor-pointer inline-flex items-center gap-1.5">
                      {uploadingImg ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>Choose File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleDishUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="flex flex-wrap items-start gap-4">
                  <label className="w-36 font-semibold text-gray-700 pt-2">Description</label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
                <div className="pl-40">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded bg-[#E63900] text-white font-semibold cursor-pointer"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SETTINGS: VIEW ITEMS */}
          {route === "view-items" && (
            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-[#E63900] text-white px-4 py-2.5 font-semibold text-sm flex justify-between items-center">
                <span>Menu Items ({products.length})</span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    goTo("add-item");
                  }}
                  className="px-3 py-1 rounded bg-white text-[#E63900] text-xs font-bold cursor-pointer"
                >
                  + Add Item
                </button>
              </div>
              <div className="p-4 divide-y divide-gray-200">
                {products.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-12 h-12 rounded object-cover shrink-0 bg-gray-100"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">
                          ₹{p.price} • {p.categorySlug} • {p.vegType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setProdName(p.name);
                          setProdPrice(String(p.price));
                          setProdCategory(p.categorySlug);
                          setProdVegType(p.vegType);
                          setProdImage(p.imageUrl);
                          setProdDesc(p.description);
                          setProdSpecial(p.isSignature);
                          goTo("add-item");
                        }}
                        className="w-8 h-8 rounded-full bg-[#F5A623] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDish(p)}
                        className="w-8 h-8 rounded-full bg-[#E62E00] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COUPONS & SERVICE AREAS */}
          {route === "coupons" && <AdminCouponsSection onNotify={showNotice} />}
          {route === "service-areas" && <AdminServiceAreasSection onNotify={showNotice} />}

          {/* WEBSITE CMS */}
          {route === "website-cms" && <AdminCmsPanel onNotify={showNotice} />}

          {/* FEEDBACK / MESSAGES & RESERVATIONS / BANQUET */}
          {route === "feedback" && (
            <AdminOperationsPanel
              mode="messages"
              orders={orders}
              reservations={reservations}
              enquiries={enquiries}
              messages={messages}
              onRefresh={loadSecondary}
              onNotify={showNotice}
            />
          )}
          {route === "bookings" && (
            <AdminOperationsPanel
              mode="bookings"
              orders={orders}
              reservations={reservations}
              enquiries={enquiries}
              messages={messages}
              onRefresh={loadSecondary}
              onNotify={showNotice}
            />
          )}

          {/* MANAGERS & ACTIVE LOG */}
          {(route === "managers" || route === "active-log") && (
            <AdminSecurityPanel onNotify={showNotice} />
          )}
        </div>

        {/* Clean Admin Footer */}
        <footer className="bg-white border-t border-gray-200 px-6 py-3 flex flex-wrap items-center justify-between text-xs text-gray-500">
          <span>All rights reserved © {new Date().getFullYear()} Navya Grand</span>
          <span>Navya Grand Admin Portal</span>
        </footer>
      </div>
    </div>
  );
}
