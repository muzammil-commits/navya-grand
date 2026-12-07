"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Upload,
  Loader2,
  CheckCircle2,
  Image as ImageIcon,
  Globe,
  ShieldCheck,
  Sparkles,
  MessageSquareQuote,
  Building2,
  Phone,
  Search,
} from "lucide-react";
import { compressImageForUpload } from "@/lib/client-image";

type CmsSection =
  | "hero-slides"
  | "services"
  | "about"
  | "hygiene-standards"
  | "testimonials"
  | "gallery-images"
  | "banquet-halls"
  | "banquet-packages"
  | "contact"
  | "pages";

interface Props {
  onNotify: (msg: string) => void;
}

export function AdminCmsPanel({ onNotify }: Props) {
  const [section, setSection] = useState<CmsSection>("hero-slides");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingItemId, setUploadingItemId] = useState<number | null>(null);
  const cacheRef = useRef<Record<string, any>>({});

  // Module data states
  const [items, setItems] = useState<any[]>([]);
  const [galleryCats, setGalleryCats] = useState<any[]>([]);
  const [aboutData, setAboutData] = useState<any>(null);
  const [pillars, setPillars] = useState<any[]>([]);
  const [contactData, setContactData] = useState<any>(null);
  const [deliveryData, setDeliveryData] = useState<any>(null);
  const [footerData, setFooterData] = useState<any>(null);

  // Quick add forms
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newImage, setNewImage] = useState("/images/dishes/chicken-biryani.png");
  const [newExtra, setNewExtra] = useState("");
  const [newCategoryId, setNewCategoryId] = useState<number>(1);
  const [newStatus, setNewStatus] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED");

  const loadSection = useCallback(async (sec: CmsSection, background = false) => {
    const cached = cacheRef.current[sec];
    if (cached) {
      if (sec === "about") {
        setAboutData(cached.about || null);
        setPillars(cached.pillars || []);
      } else if (sec === "contact") {
        setContactData(cached.contact || null);
        setDeliveryData(cached.delivery || null);
        setFooterData(cached.footer || null);
      } else {
        setItems(cached.items || []);
        if (cached.galleryCats) setGalleryCats(cached.galleryCats);
      }
      if (!background) return;
    } else if (!background) {
      setLoading(true);
    }

    try {
      if (sec === "gallery-images") {
        const [imgRes, catRes] = await Promise.all([
          fetch("/api/admin/cms/gallery-images"),
          fetch("/api/admin/cms/gallery-categories"),
        ]);
        const [imgJson, catJson] = await Promise.all([imgRes.json(), catRes.json()]);
        const nextItems = imgJson.items || [];
        const nextCats = catJson.items || [];
        cacheRef.current[sec] = { items: nextItems, galleryCats: nextCats };
        setItems(nextItems);
        setGalleryCats(nextCats);
        if (nextCats[0]?.id) setNewCategoryId(nextCats[0].id);
      } else if (sec === "about") {
        const res = await fetch("/api/admin/cms/about");
        const json = await res.json();
        cacheRef.current[sec] = { about: json.about || null, pillars: json.pillars || [] };
        setAboutData(json.about || null);
        setPillars(json.pillars || []);
      } else if (sec === "contact") {
        const [cRes, dRes, fRes] = await Promise.all([
          fetch("/api/admin/cms/contact"),
          fetch("/api/admin/cms/delivery"),
          fetch("/api/admin/cms/footer"),
        ]);
        const [cJson, dJson, fJson] = await Promise.all([
          cRes.json(),
          dRes.json(),
          fRes.json(),
        ]);
        cacheRef.current[sec] = {
          contact: cJson.contact || null,
          delivery: dJson.delivery || null,
          footer: fJson.footer || null,
        };
        setContactData(cJson.contact || null);
        setDeliveryData(dJson.delivery || null);
        setFooterData(fJson.footer || null);
      } else {
        const res = await fetch(`/api/admin/cms/${sec}`);
        const json = await res.json();
        const nextItems = json.items || [];
        cacheRef.current[sec] = { items: nextItems };
        setItems(nextItems);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSection(section);
  }, [section, loadSection]);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void | Promise<void>,
    itemId?: number
  ) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;
    if (itemId !== undefined) setUploadingItemId(itemId);
    else setUploading(true);
    try {
      const file = await compressImageForUpload(rawFile);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        await onUrl(data.imageUrl);
        onNotify("Image uploaded & saved!");
      } else {
        onNotify(data.error || "Image upload failed.");
      }
    } catch {
      onNotify("Network error during image upload.");
    } finally {
      setUploading(false);
      setUploadingItemId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        title: newTitle,
        description: newDesc,
        imageUrl: newImage,
        status: newStatus,
      };
      if (section === "hero-slides") {
        payload.eyebrow = newExtra || "Navya Grand";
        payload.subtitle = newSubtitle || newTitle;
        payload.mobileImageUrl = newImage;
      } else if (section === "services") {
        payload.fullDescription = newDesc;
        payload.highlights = newExtra
          ? newExtra.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
      } else if (section === "hygiene-standards") {
        payload.badge = newExtra || "Certified Protocol";
        payload.frequency = newSubtitle || "Daily";
        payload.checklist = [];
      } else if (section === "testimonials") {
        payload.role = newSubtitle || "Verified Guest";
        payload.rating = Number(newExtra || 5);
        payload.isSample = false;
      } else if (section === "gallery-images") {
        payload.categoryId = newCategoryId;
      } else if (section === "banquet-halls") {
        payload.capacity = Number(newExtra || 100);
        payload.capacityLabel = `${newExtra || 100} Guests Capacity`;
      } else if (section === "banquet-packages") {
        const price = Number(newExtra || 500);
        payload.pricePerPlate = price;
        payload.priceLabel = `${price}/- Per Plate`;
        payload.badge = newSubtitle || "Banquet Plan";
        payload.features = newDesc.split("\n").map((s) => s.trim()).filter(Boolean);
      }

      const res = await fetch(`/api/admin/cms/${section}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setNewTitle("");
        setNewSubtitle("");
        setNewDesc("");
        setNewExtra("");
        onNotify("Content added and synchronized.");
        delete cacheRef.current[section];
        await loadSection(section, true);
      } else {
        const d = await res.json();
        onNotify(d.error || "Failed to add content.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateRecord = async (mod: string, payload: Record<string, any>) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/${mod}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onNotify("Changes saved & published to live website.");
        if (payload.id) {
          setItems((prev) =>
            prev.map((x) => (x.id === payload.id ? { ...x, ...payload } : x))
          );
        }
        delete cacheRef.current[section];
        loadSection(section, true);
      } else {
        const d = await res.json();
        onNotify(d.error || "Failed to update.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (mod: string, id: number) => {
    if (!confirm("Are you sure you want to permanently delete this item?")) return;
    const res = await fetch(`/api/admin/cms/${mod}?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onNotify("Item deleted.");
      setItems((prev) => prev.filter((x) => x.id !== id));
      delete cacheRef.current[section];
    } else {
      const d = await res.json();
      onNotify(d.error || "Failed to delete item.");
    }
  };

  const SECTIONS: Array<{ key: CmsSection; label: string; icon: React.ReactNode }> = [
    { key: "hero-slides", label: "Hero Slider", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { key: "services", label: "Services", icon: <Globe className="w-3.5 h-3.5" /> },
    { key: "about", label: "About & Pillars", icon: <Globe className="w-3.5 h-3.5" /> },
    { key: "hygiene-standards", label: "Hygiene Standards", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { key: "testimonials", label: "Testimonials", icon: <MessageSquareQuote className="w-3.5 h-3.5" /> },
    { key: "gallery-images", label: "Gallery", icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { key: "banquet-halls", label: "Banquet Halls", icon: <Building2 className="w-3.5 h-3.5" /> },
    { key: "banquet-packages", label: "Banquet Packages", icon: <Building2 className="w-3.5 h-3.5" /> },
    { key: "contact", label: "Contact, Delivery & Footer", icon: <Phone className="w-3.5 h-3.5" /> },
    { key: "pages", label: "Pages & SEO", icon: <Search className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSection(s.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              section === s.key
                ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15]"
                : "bg-white text-[#3D050C] border-[#D4A143]/40 hover:bg-[#FDF7EC]"
            }`}
          >
            {s.icon}
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 text-center text-[#664941] flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#5E0B15]" />
          <span>Loading {section}...</span>
        </div>
      ) : section === "about" && aboutData ? (
        <div className="space-y-6">
          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#3D050C]">
              About Navya Grand Content
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5E0B15] mb-1">Heading</label>
                <input
                  type="text"
                  value={aboutData.title || ""}
                  onChange={(e) => setAboutData({ ...aboutData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E0B15] mb-1">Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aboutData.imageUrl || ""}
                    onChange={(e) => setAboutData({ ...aboutData, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#F6EAD4] border border-[#D4A143]/50 text-xs font-semibold text-[#5E0B15] cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUpload(e, (url) => setAboutData({ ...aboutData, imageUrl: url }))
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E0B15] mb-1">Summary</label>
              <textarea
                rows={3}
                value={aboutData.description || ""}
                onChange={(e) => setAboutData({ ...aboutData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5E0B15] mb-1">Extended Story</label>
              <textarea
                rows={4}
                value={aboutData.extendedStory || ""}
                onChange={(e) => setAboutData({ ...aboutData, extendedStory: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleUpdateRecord("about", aboutData)}
              className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save &amp; Publish About</span>
            </button>
          </div>

          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#3D050C]">
              Culinary Pillars ({pillars.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pillars.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/35 space-y-2">
                  <input
                    type="text"
                    value={p.title}
                    onChange={(e) =>
                      setPillars((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x))
                      )
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4A143]/40 text-sm font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={p.description}
                    onChange={(e) =>
                      setPillars((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x))
                      )
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4A143]/40 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateRecord("pillars", p)}
                      className="px-3 py-1 rounded-full bg-[#5E0B15] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : section === "contact" && contactData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#3D050C]">
              Restaurant Contact &amp; WhatsApp
            </h3>
            {(
              [
                ["brandName", "Brand Name"],
                ["primaryPhone", "Primary Phone"],
                ["landline", "Landline"],
                ["whatsappNumber", "WhatsApp Number (e.g. 919154330011)"],
                ["email", "Email"],
                ["openingHours", "Opening Hours"],
                ["addressLine1", "Address Line 1"],
                ["addressLine2", "Address Line 2"],
                ["city", "City"],
                ["pincode", "Pincode"],
                ["mapDirectionsUrl", "Google Maps Directions URL"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">{label}</label>
                <input
                  type="text"
                  value={contactData[field] || ""}
                  onChange={(e) => setContactData({ ...contactData, [field]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => handleUpdateRecord("contact", contactData)}
              className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Contact Info</span>
            </button>
          </div>

          <div className="space-y-6">
            {deliveryData && (
              <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 sm:p-6 space-y-3">
                <h3 className="font-display text-xl font-bold text-[#3D050C]">
                  Delivery, Tax &amp; UPI Settings
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">Fee (₹)</label>
                    <input
                      type="number"
                      value={deliveryData.deliveryFee ?? 40}
                      onChange={(e) =>
                        setDeliveryData({ ...deliveryData, deliveryFee: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">Free Above (₹)</label>
                    <input
                      type="number"
                      value={deliveryData.freeDeliveryAbove ?? 600}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          freeDeliveryAbove: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">GST (%)</label>
                    <input
                      type="number"
                      value={deliveryData.taxRatePercent ?? 5}
                      onChange={(e) =>
                        setDeliveryData({
                          ...deliveryData,
                          taxRatePercent: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">Restaurant UPI ID</label>
                  <input
                    type="text"
                    value={deliveryData.upiId || ""}
                    onChange={(e) => setDeliveryData({ ...deliveryData, upiId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleUpdateRecord("delivery", deliveryData)}
                  className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Delivery Settings</span>
                </button>
              </div>
            )}

            {footerData && (
              <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 sm:p-6 space-y-3">
                <h3 className="font-display text-xl font-bold text-[#3D050C]">
                  Footer Settings
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">Brand Description</label>
                  <textarea
                    rows={2}
                    value={footerData.description || ""}
                    onChange={(e) => setFooterData({ ...footerData, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5E0B15] mb-0.5">Copyright Text</label>
                  <input
                    type="text"
                    value={footerData.copyrightText || ""}
                    onChange={(e) => setFooterData({ ...footerData, copyrightText: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleUpdateRecord("footer", footerData)}
                  className="btn-maroon px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Footer</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Add New Record Form (except pages) */}
          {section !== "pages" && (
            <form
              onSubmit={handleCreate}
              className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#3D050C]">
                  Add New {section.replace(/-/g, " ")}
                </h3>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as "PUBLISHED" | "DRAFT")}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FDF7EC] border border-[#D4A143]/50"
                >
                  <option value="PUBLISHED">Publish Immediately</option>
                  <option value="DRAFT">Save as Draft</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder={
                    section === "testimonials" ? "Guest Name *" : "Title *"
                  }
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                />

                {section === "gallery-images" ? (
                  <select
                    value={newCategoryId}
                    onChange={(e) => setNewCategoryId(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  >
                    {galleryCats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder={
                      section === "testimonials"
                        ? "Guest Role / City"
                        : section === "banquet-packages"
                          ? "Badge (e.g. Chef's Special)"
                          : section === "hygiene-standards"
                            ? "Inspection Frequency"
                            : "Subtitle"
                    }
                    value={newSubtitle}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                )}

                <input
                  type="text"
                  placeholder={
                    section === "banquet-packages"
                      ? "Price per plate (e.g. 650)"
                      : section === "banquet-halls"
                        ? "Capacity (e.g. 250)"
                        : section === "testimonials"
                          ? "Rating (1-5)"
                          : "Badge / Eyebrow / Highlights"
                  }
                  value={newExtra}
                  onChange={(e) => setNewExtra(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={2}
                  placeholder={
                    section === "banquet-packages"
                      ? "Features (one per line)"
                      : "Description / Quote"
                  }
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-sm"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#F6EAD4] border border-[#D4A143]/50 text-xs font-semibold text-[#5E0B15] cursor-pointer inline-flex items-center gap-1 shrink-0">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(e, setNewImage)}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-maroon px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </form>
          )}

          {/* Existing Items List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white/95 rounded-2xl border border-[#D4A143]/40 p-4 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F6EAD4]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#3D050C] truncate">{item.title}</p>
                      <p className="text-xs text-[#664941] truncate">
                        {item.subtitle || item.role || item.category?.title || item.priceLabel || item.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.status && (
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateRecord(section, {
                            id: item.id,
                            status: item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          item.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status}
                      </button>
                    )}
                    {section !== "pages" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(section, item.id)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {section === "pages" ? (
                  <div className="space-y-2 text-xs">
                    <input
                      type="text"
                      placeholder="SEO Title"
                      value={item.seoTitle || ""}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, seoTitle: e.target.value } : x))
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40"
                    />
                    <textarea
                      rows={2}
                      placeholder="Meta Description"
                      value={item.metaDescription || ""}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id ? { ...x, metaDescription: e.target.value } : x
                          )
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateRecord("pages", item)}
                      className="px-4 py-1.5 rounded-full bg-[#5E0B15] text-white font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Save SEO</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    <input
                      type="text"
                      value={item.title || ""}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x))
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40 font-semibold"
                    />
                    {item.pricePerPlate !== undefined && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={item.pricePerPlate}
                          onChange={(e) => {
                            const p = Number(e.target.value);
                            setItems((prev) =>
                              prev.map((x) =>
                                x.id === item.id
                                  ? { ...x, pricePerPlate: p, priceLabel: `${p}/- Per Plate` }
                                  : x
                              )
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40"
                        />
                        <input
                          type="text"
                          value={item.badge || ""}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, badge: e.target.value } : x))
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40"
                        />
                      </div>
                    )}
                    {item.description !== undefined && (
                      <textarea
                        rows={2}
                        value={item.description || ""}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x) =>
                              x.id === item.id ? { ...x, description: e.target.value } : x
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FDF7EC] border border-[#D4A143]/40"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      {item.imageUrl !== undefined && (
                        <label className="px-3 py-1 rounded-full bg-[#F6EAD4] border border-[#D4A143]/50 text-[#5E0B15] font-semibold cursor-pointer inline-flex items-center gap-1">
                          {uploadingItemId === item.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                          <span>
                            {uploadingItemId === item.id ? "Uploading..." : "Replace Image"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleUpload(
                                e,
                                async (url) => {
                                  const patchPayload: Record<string, any> = {
                                    ...item,
                                    imageUrl: url,
                                  };
                                  if (section === "hero-slides") {
                                    patchPayload.mobileImageUrl = url;
                                  }
                                  setItems((prev) =>
                                    prev.map((x) =>
                                      x.id === item.id ? { ...x, ...patchPayload } : x
                                    )
                                  );
                                  await handleUpdateRecord(section, patchPayload);
                                },
                                item.id
                              )
                            }
                          />
                        </label>
                      )}
                      <button
                        type="button"
                        onClick={() => handleUpdateRecord(section, item)}
                        className="px-4 py-1.5 rounded-full bg-[#5E0B15] text-white font-semibold cursor-pointer inline-flex items-center gap-1 ml-auto"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
