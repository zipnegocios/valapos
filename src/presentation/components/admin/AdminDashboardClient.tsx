"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  Cloud,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Paperclip,
  Plus,
  Quote,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { AuthenticatedAdmin } from "@/domain/entities/admin-user";
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_LABELS,
  EXTERNAL_APPROVAL_STATUSES,
  EXTERNAL_STATUS_LABELS,
  HARDWARE_INTEREST_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  type BusinessType,
  type ExternalApprovalStatus,
  type Lead,
  type LeadDetail,
  type LeadStats,
  type LeadStatus,
} from "@/domain/entities/lead";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import type { QaAuditReport } from "@/domain/entities/qa-report";
import type { SiteSettingsMap } from "@/domain/entities/site-setting";
import type { Testimonial } from "@/domain/entities/testimonial";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { QaAuditDashboard } from "@/presentation/components/admin/QaAuditDashboard";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import {
  DemoLockIcon,
  SmartPosDeviceIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

type AdminTab = "leads" | "media" | "testimonials" | "settings" | "qa";

export function AdminDashboardClient({
  admin,
  initialStorageProvider,
}: {
  admin: AuthenticatedAdmin;
  initialStorageProvider: "r2" | "local";
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");
  const [toast, setToast] = useState<string | null>(null);

  // Leads state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterExternal, setFilterExternal] = useState<string>("");
  const [filterBusiness, setFilterBusiness] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Selected lead detail drawer
  const [selectedLead, setSelectedLead] = useState<LeadDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editStatus, setEditStatus] = useState<LeadStatus>("nuevo");
  const [editExternalStatus, setEditExternalStatus] =
    useState<ExternalApprovalStatus>("pendiente");
  const [editExternalRef, setEditExternalRef] = useState("");
  const [editMetadataText, setEditMetadataText] = useState("{}");
  const [newNote, setNewNote] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [authorizingDemo, setAuthorizingDemo] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  // Media R2 state
  const [mediaSlots, setMediaSlots] = useState<ResolvedMediaSlot[]>([]);
  const [storageProvider, setStorageProvider] = useState<"r2" | "local">(
    initialStorageProvider,
  );
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Testimonials state
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [tAuthor, setTAuthor] = useState("");
  const [tBusiness, setTBusiness] = useState("");
  const [tType, setTType] = useState<BusinessType>("retail");
  const [tCity, setTCity] = useState("");
  const [tQuote, setTQuote] = useState("");

  // Settings state
  const [settings, setSettings] = useState<SiteSettingsMap | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [syncingBcv, setSyncingBcv] = useState(false);

  // QA Audit Report state
  const [qaReport, setQaReport] = useState<QaAuditReport | null>(null);
  const [qaSource, setQaSource] = useState<"github_qa_reports" | "local_bundled" | "none">("none");
  const [qaLoading, setQaLoading] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const handleUnauthorized = useCallback(
    (res: Response): boolean => {
      if (res.status === 401) {
        router.push("/admin/login");
        router.refresh();
        return true;
      }
      return false;
    },
    [router],
  );

  const fetchLeads = useCallback(async () => {
    setLeadsLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (filterStatus) qs.set("status", filterStatus);
      if (filterExternal) qs.set("externalStatus", filterExternal);
      if (filterBusiness) qs.set("businessType", filterBusiness);
      qs.set("page", String(page));

      const res = await fetch(`/api/admin/leads?${qs.toString()}`);
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        setLeads(json.data.items);
        setStats(json.data.stats);
        setTotalLeads(json.data.total ?? json.data.items.length);
        setTotalPages(json.data.totalPages ?? 1);
      }
    } finally {
      setLeadsLoading(false);
    }
  }, [search, filterStatus, filterExternal, filterBusiness, page, handleUnauthorized]);

  const fetchMedia = useCallback(async () => {
    const res = await fetch("/api/admin/media");
    if (handleUnauthorized(res)) return;
    const json = await res.json();
    if (res.ok && json.ok) {
      setMediaSlots(json.data.slots);
      setStorageProvider(json.data.storageProvider);
    }
  }, [handleUnauthorized]);

  const fetchTestimonials = useCallback(async () => {
    const res = await fetch("/api/admin/testimonials");
    if (handleUnauthorized(res)) return;
    const json = await res.json();
    if (res.ok && json.ok) {
      setTestimonials(json.data);
    }
  }, [handleUnauthorized]);

  const fetchSettings = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (handleUnauthorized(res)) return;
    const json = await res.json();
    if (res.ok && json.ok) {
      setSettings(json.data);
    }
  }, [handleUnauthorized]);

  const fetchQaReport = useCallback(async (fresh = false) => {
    setQaLoading(true);
    try {
      const url = fresh ? "/api/admin/qa-report?fresh=1" : "/api/admin/qa-report";
      const res = await fetch(url, { cache: "no-store" });
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        setQaReport(json.data.report ?? null);
        setQaSource(json.data.source ?? "none");
      }
    } finally {
      setQaLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    if (activeTab === "media") void fetchMedia();
    if (activeTab === "testimonials") void fetchTestimonials();
    if (activeTab === "settings") void fetchSettings();
    if (activeTab === "qa") void fetchQaReport();
  }, [activeTab, fetchMedia, fetchTestimonials, fetchSettings, fetchQaReport]);

  const openLeadDetail = async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/leads/${id}`);
      const json = await res.json();
      if (res.ok && json.ok) {
        const d: LeadDetail = json.data;
        setSelectedLead(d);
        setEditStatus(d.status);
        setEditExternalStatus(d.externalStatus);
        setEditExternalRef(d.externalRef ?? "");
        setEditMetadataText(JSON.stringify(d.commercialMetadata ?? {}, null, 2));
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSaveLead = async () => {
    if (!selectedLead) return;
    let parsedMeta: Record<string, unknown> = {};
    try {
      const parsed: unknown = JSON.parse(editMetadataText || "{}");
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        showToast("Los metadatos comerciales deben ser un objeto JSON (ej. {\"banco\": \"...\"}).");
        return;
      }
      parsedMeta = parsed as Record<string, unknown>;
    } catch {
      showToast("El JSON de metadatos comerciales no es válido.");
      return;
    }

    setSavingLead(true);
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          externalStatus: editExternalStatus,
          externalRef: editExternalRef.trim() || null,
          commercialMetadata: parsedMeta,
          commercialMetadataMode: "replace",
        }),
      });
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        const updated: LeadDetail = json.data;
        setSelectedLead(updated);
        setEditStatus(updated.status);
        setEditExternalStatus(updated.externalStatus);
        setEditExternalRef(updated.externalRef ?? "");
        setEditMetadataText(JSON.stringify(updated.commercialMetadata ?? {}, null, 2));
        showToast("Lead actualizado correctamente");
        void fetchLeads();
      } else {
        showToast(json?.error?.message || "No se pudo actualizar");
      }
    } finally {
      setSavingLead(false);
    }
  };

  const handleAuthorizeDemo = async (leadId: string) => {
    setAuthorizingDemo(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}/demo-access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ validDays: 7 }),
      });
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        await openLeadDetail(leadId);
        void fetchLeads();
        showToast("Acceso privado a la demo Smart POS autorizado por 7 días");
      } else {
        showToast(json?.error?.message || "No se pudo autorizar el acceso");
      }
    } finally {
      setAuthorizingDemo(false);
    }
  };

  const handleRevokeDemo = async (leadId: string) => {
    setAuthorizingDemo(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}/demo-access`, {
        method: "DELETE",
      });
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        await openLeadDetail(leadId);
        void fetchLeads();
        showToast("Acceso privado a la demo Smart POS revocado");
      } else {
        showToast(json?.error?.message || "No se pudo revocar el acceso");
      }
    } finally {
      setAuthorizingDemo(false);
    }
  };

  const handleCopyDemoLink = async (accessPath: string) => {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${accessPath}` : accessPath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast("Enlace privado copiado al portapapeles");
    } catch {
      showToast("No se pudo copiar automáticamente; selecciona el enlace manualmente.");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !newNote.trim()) return;
    const res = await fetch(`/api/admin/leads/${selectedLead.id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newNote.trim() }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setNewNote("");
      await openLeadDetail(selectedLead.id);
      showToast("Nota agregada");
    }
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedLead || !e.target.files?.[0]) return;
    setUploadingAttachment(true);
    try {
      const formData = new FormData();
      formData.append("file", e.target.files[0]);
      const res = await fetch(`/api/admin/leads/${selectedLead.id}/attachments`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        await openLeadDetail(selectedLead.id);
        showToast("Adjunto subido correctamente");
      } else {
        showToast(json?.error?.message || "Error subiendo archivo");
      }
    } finally {
      setUploadingAttachment(false);
      e.target.value = "";
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!selectedLead) return;
    const res = await fetch(
      `/api/admin/leads/${selectedLead.id}/attachments/${attachmentId}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      await openLeadDetail(selectedLead.id);
      showToast("Adjunto eliminado");
    }
  };

  const handleUploadMediaSlot = async (
    slot: string,
    file: File | undefined,
  ) => {
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const formData = new FormData();
      formData.append("slot", slot);
      formData.append("file", file);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        await fetchMedia();
        showToast("Activo visual actualizado en vivo");
      } else {
        showToast(json?.error?.message || "Error subiendo medio");
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleResetMediaSlot = async (slot: string) => {
    const res = await fetch(`/api/admin/media/${slot}`, { method: "DELETE" });
    if (res.ok) {
      await fetchMedia();
      showToast("Slot restaurado al visual base");
    }
  };

  const handleCreateTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: tAuthor,
        businessName: tBusiness,
        businessType: tType,
        city: tCity,
        quote: tQuote,
        status: "draft",
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setTAuthor("");
      setTBusiness("");
      setTCity("");
      setTQuote("");
      await fetchTestimonials();
      showToast("Testimonio guardado en borrador");
    } else {
      showToast(json?.error?.message || "Error al crear testimonio");
    }
  };

  const handleToggleTestimonial = async (t: Testimonial) => {
    const next = t.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/testimonials/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      await fetchTestimonials();
      showToast(next === "published" ? "Testimonio publicado" : "Movido a borrador");
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchTestimonials();
      showToast("Testimonio eliminado");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setSettings(json.data);
        showToast("Configuración guardada");
      } else {
        showToast(json?.error?.message || "Error guardando configuración");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSyncBcv = async () => {
    setSyncingBcv(true);
    try {
      const res = await fetch("/api/admin/settings/sync-bcv", { method: "POST" });
      if (handleUnauthorized(res)) return;
      const json = await res.json();
      if (res.ok && json.ok) {
        setSettings(json.data);
        showToast(
          `Tasa BCV sincronizada desde DolarAPI: Bs. ${Number(json.data.bcvReferenceRate).toFixed(2)}`,
        );
      } else {
        showToast(json?.error?.message || "No se pudo sincronizar desde DolarAPI");
      }
    } finally {
      setSyncingBcv(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--vala-canvas)] text-[var(--vala-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vala-indigo)]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <ValaLogo variant="dark" />
            <span className="hidden rounded-lg bg-[var(--vala-indigo)]/8 px-2.5 py-1 text-xs font-extrabold text-[var(--vala-indigo)] sm:inline-block">
              Panel Leads & R2
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] px-3 py-1 text-xs font-bold text-[var(--vala-indigo)] md:inline-flex">
              <Cloud className="h-3.5 w-3.5 text-[var(--vala-cyan)]" />
              Storage: {storageProvider === "r2" ? "Cloudflare R2" : "Local fallback"}
            </span>
            <Link
              href="/simulador"
              target="_blank"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--vala-violet)]/25 bg-[var(--vala-violet)]/6 px-3 text-xs font-bold text-[var(--vala-indigo)] sm:inline-flex"
            >
              <SmartPosDeviceIcon className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
              Demo Smart POS
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--vala-indigo)]/12 bg-white px-3 text-xs font-bold text-[var(--vala-indigo)]"
            >
              Ver sitio
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--vala-indigo)] px-3 text-xs font-bold text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[var(--vala-indigo)] px-4 py-3 text-xs font-bold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--vala-indigo)]">
              Hola, {admin.name}
            </h1>
            <p className="text-sm text-[var(--vala-muted)]">
              Gestiona prospectos comerciales, estados de aprobación bancaria, medios en R2 y configuración pública.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "leads", label: "Leads & Seguimiento", icon: Users },
            { id: "media", label: "Medios R2 (Slots Web)", icon: ImageIcon },
            { id: "testimonials", label: "Testimonios Reales", icon: Quote },
            { id: "qa", label: "Calidad & Auditorías QA", icon: ShieldCheck },
            { id: "settings", label: "Configuración & API v1", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-extrabold ${
                  active
                    ? "bg-[var(--vala-indigo)] text-white shadow"
                    : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ===================== TAB 1: LEADS ===================== */}
        {activeTab === "leads" && (
          <div className="mt-6 space-y-6">
            {/* KPI Summary Cards */}
            {stats && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="vala-card rounded-2xl p-4">
                  <p className="text-xs font-bold text-[var(--vala-muted)]">Total Leads</p>
                  <p className="tabular-nums-strict mt-1 text-3xl font-extrabold text-[var(--vala-indigo)]">
                    {stats.total}
                  </p>
                </div>
                <div className="vala-card rounded-2xl p-4">
                  <p className="text-xs font-bold text-[var(--vala-muted)]">Nuevos</p>
                  <p className="tabular-nums-strict mt-1 text-3xl font-extrabold text-[var(--vala-violet)]">
                    {stats.byStatus.nuevo}
                  </p>
                </div>
                <div className="vala-card rounded-2xl p-4">
                  <p className="text-xs font-bold text-[var(--vala-muted)]">
                    Rev. Bancaria / Terminales Aprob.
                  </p>
                  <p className="tabular-nums-strict mt-1 text-3xl font-extrabold text-emerald-700">
                    {Math.max(
                      stats.byStatus.en_evaluacion_bancaria + stats.byStatus.aprobado,
                      stats.byExternalStatus.en_revision_bancaria +
                        stats.byExternalStatus.aprobado_terminal,
                    )}
                  </p>
                </div>
                <div className="vala-card rounded-2xl p-4">
                  <p className="text-xs font-bold text-[var(--vala-muted)]">Últimos 7 días</p>
                  <p className="tabular-nums-strict mt-1 text-3xl font-extrabold text-[var(--vala-indigo)]">
                    {stats.last7DaysCount}
                  </p>
                </div>
              </div>
            )}

            {/* Filters Bar */}
            <div className="vala-card flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vala-muted)]" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar por nombre, comercio, WhatsApp, ref..."
                  className="min-h-[42px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] pl-9 pr-3 text-sm"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filtrar por estado interno"
                className="min-h-[42px] rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
              >
                <option value="">Todos los estados</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {LEAD_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>

              <select
                value={filterExternal}
                onChange={(e) => {
                  setFilterExternal(e.target.value);
                  setPage(1);
                }}
                aria-label="Filtrar por estado comercial externo"
                className="min-h-[42px] rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
              >
                <option value="">Estado externo (todos)</option>
                {EXTERNAL_APPROVAL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {EXTERNAL_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>

              <select
                value={filterBusiness}
                onChange={(e) => {
                  setFilterBusiness(e.target.value);
                  setPage(1);
                }}
                aria-label="Filtrar por tipo de negocio"
                className="min-h-[42px] rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
              >
                <option value="">Todos los giros</option>
                {BUSINESS_TYPES.map((b) => (
                  <option key={b} value={b}>
                    {BUSINESS_TYPE_LABELS[b]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => void fetchLeads()}
                aria-label="Recargar leads"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const qs = new URLSearchParams();
                  if (search.trim()) qs.set("search", search.trim());
                  if (filterStatus) qs.set("status", filterStatus);
                  if (filterExternal) qs.set("externalStatus", filterExternal);
                  if (filterBusiness) qs.set("businessType", filterBusiness);
                  const suffix = qs.toString() ? `?${qs.toString()}` : "";
                  window.location.assign(`/api/admin/leads/export${suffix}`);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--vala-indigo)] px-3.5 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar CSV
              </button>
            </div>

            {/* Leads Table */}
            <div className="vala-card overflow-hidden rounded-2xl">
              {leadsLoading ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm text-[var(--vala-muted)]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Cargando leads...
                </div>
              ) : leads.length === 0 ? (
                <div className="p-10 text-center text-sm text-[var(--vala-muted)]">
                  Aún no hay leads que coincidan con este filtro.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] text-xs font-extrabold uppercase text-[var(--vala-muted)]">
                      <tr>
                        <th className="px-4 py-3">Prospecto</th>
                        <th className="px-4 py-3">Giro / Hardware</th>
                        <th className="px-4 py-3">Estado Interno</th>
                        <th className="px-4 py-3">Eval. Externa</th>
                        <th className="px-4 py-3">Fecha</th>
                        <th className="px-4 py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--vala-indigo)]/8 bg-white">
                      {leads.map((lead) => (
                        <tr
                          key={lead.id}
                          className="transition-colors hover:bg-[var(--vala-canvas)]/60"
                        >
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-extrabold text-[var(--vala-indigo)]">
                                {lead.fullName}
                              </p>
                              {(() => {
                                const demoMeta = lead.commercialMetadata?.demoAccess as
                                  | { authorized?: boolean; revoked?: boolean }
                                  | undefined;
                                const demoReq = Boolean(
                                  lead.commercialMetadata?.demoAccessRequested ||
                                    lead.source === "web_demo_request",
                                );
                                if (demoMeta?.authorized && !demoMeta?.revoked) {
                                  return (
                                    <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                                      Demo autorizada
                                    </span>
                                  );
                                }
                                if (demoReq) {
                                  return (
                                    <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                                      Solicita demo
                                    </span>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                            <p className="text-xs text-[var(--vala-muted)]">
                              {lead.businessName || "Sin nombre comercial"} · {lead.whatsapp}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-bold text-[var(--vala-ink)]">
                              {BUSINESS_TYPE_LABELS[lead.businessType]}
                            </p>
                            <p className="text-[var(--vala-muted)]">
                              {HARDWARE_INTEREST_LABELS[lead.hardwareInterest]}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[var(--vala-violet)]/12 px-2.5 py-1 text-xs font-bold text-[var(--vala-violet)]">
                              {LEAD_STATUS_LABELS[lead.status]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className="rounded-full bg-[var(--vala-indigo)]/8 px-2.5 py-1 font-bold text-[var(--vala-indigo)]">
                              {EXTERNAL_STATUS_LABELS[lead.externalStatus]}
                            </span>
                            {lead.externalRef && (
                              <p className="mt-1 font-mono text-[11px] text-[var(--vala-muted)]">
                                Ref: {lead.externalRef}
                              </p>
                            )}
                          </td>
                          <td className="tabular-nums-strict px-4 py-3 text-xs text-[var(--vala-muted)]">
                            {new Date(lead.createdAt).toLocaleDateString("es-VE")}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <a
                                href={buildWhatsappUrl(
                                  lead.whatsapp,
                                  `Hola ${lead.fullName}, te escribimos del equipo VALA POS respecto a tu solicitud.`,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`WhatsApp a ${lead.fullName}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#15803D] hover:bg-emerald-100"
                              >
                                <WhatsAppIcon className="h-4 w-4" />
                              </a>
                              <button
                                type="button"
                                onClick={() => void openLeadDetail(lead.id)}
                                className="min-h-[36px] rounded-lg bg-[var(--vala-indigo)] px-3 text-xs font-bold text-white"
                              >
                                Gestionar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Controls */}
              {!leadsLoading && totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] px-4 py-3 text-xs">
                  <span className="tabular-nums-strict font-semibold text-[var(--vala-muted)]">
                    Página {page} de {totalPages} · {totalLeads} leads
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="min-h-[38px] rounded-lg border border-[var(--vala-indigo)]/15 bg-white px-3 font-bold text-[var(--vala-indigo)] disabled:opacity-45"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="min-h-[38px] rounded-lg border border-[var(--vala-indigo)]/15 bg-white px-3 font-bold text-[var(--vala-indigo)] disabled:opacity-45"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================== TAB 2: MEDIA R2 ===================== */}
        {activeTab === "media" && (
          <div className="mt-6 space-y-4">
            <div className="vala-card rounded-2xl p-5">
              <h2 className="text-lg font-extrabold text-[var(--vala-indigo)]">
                Slots visuales conectados a {storageProvider === "r2" ? "Cloudflare R2" : "Almacenamiento Local"}
              </h2>
              <p className="mt-1 text-sm text-[var(--vala-muted)]">
                Reemplaza renders 3D, fotos reales de terminales Newland (N950S, N750, N950K), capturas o micro-videos MP4/WebM en vivo sin volver a desplegar.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mediaSlots.map((slot) => (
                <div
                  key={slot.slot}
                  className="vala-card flex flex-col justify-between rounded-2xl p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--vala-indigo)]/8 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--vala-indigo)]">
                        {slot.section}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase ${
                          slot.isCustom ? "text-emerald-700" : "text-[var(--vala-muted)]"
                        }`}
                      >
                        {slot.isCustom ? "Personalizado R2" : "Visual base"}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-[var(--vala-indigo)]">
                      {slot.label}
                    </h3>
                    <p className="text-xs text-[var(--vala-muted)]">{slot.recommendedRatio}</p>

                    <div className="mt-3 overflow-hidden rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]">
                      {slot.url ? (
                        slot.mimeType?.startsWith("video/") ? (
                          <video
                            src={slot.url}
                            muted
                            loop
                            playsInline
                            controls
                            className="aspect-video w-full object-cover"
                          />
                        ) : (
                          <img
                            src={slot.url}
                            alt={slot.altText}
                            className="aspect-video w-full object-cover"
                          />
                        )
                      ) : (
                        <div className="flex aspect-video items-center justify-center p-4 text-center text-xs text-[var(--vala-muted)]">
                          Usa componente UI interactivo por defecto (sube una imagen/video para reemplazarlo)
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <label className="vala-btn-primary inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold">
                      {uploadingSlot === slot.slot ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {uploadingSlot === slot.slot ? "Subiendo..." : "Subir archivo"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,video/mp4,video/webm"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          void handleUploadMediaSlot(slot.slot, file);
                        }}
                      />
                    </label>
                    {slot.isCustom && (
                      <button
                        type="button"
                        onClick={() => void handleResetMediaSlot(slot.slot)}
                        title="Restaurar visual base"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--vala-indigo)]/15 bg-white text-[var(--vala-indigo)]"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== TAB 3: TESTIMONIALS ===================== */}
        {activeTab === "testimonials" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateTestimonial}
              className="vala-card space-y-3 rounded-2xl p-5 lg:col-span-5"
            >
              <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Cargar testimonio real verificado
              </h2>
              <p className="text-xs text-[var(--vala-muted)]">
                Solo se muestran en la web pública los testimonios marcados como &ldquo;Publicado&rdquo;.
              </p>
              <input
                required
                value={tAuthor}
                onChange={(e) => setTAuthor(e.target.value)}
                placeholder="Nombre del cliente"
                className="min-h-[42px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
              />
              <input
                required
                value={tBusiness}
                onChange={(e) => setTBusiness(e.target.value)}
                placeholder="Nombre del comercio"
                className="min-h-[42px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tType}
                  onChange={(e) => setTType(e.target.value as BusinessType)}
                  className="min-h-[42px] rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-2.5 text-xs font-bold"
                >
                  {BUSINESS_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {BUSINESS_TYPE_LABELS[b]}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={tCity}
                  onChange={(e) => setTCity(e.target.value)}
                  placeholder="Ciudad"
                  className="min-h-[42px] rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                value={tQuote}
                onChange={(e) => setTQuote(e.target.value)}
                placeholder="Cita real autorizada por el cliente..."
                className="w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] p-3 text-sm"
              />
              <button
                type="submit"
                className="vala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" />
                Guardar en borrador
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {testimonials.length === 0 ? (
                <div className="vala-card rounded-2xl p-8 text-center text-sm text-[var(--vala-muted)]">
                  Sin testimonios cargados. El bloque público permanece limpio hasta publicar testimonios reales.
                </div>
              ) : (
                testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="vala-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[var(--vala-indigo)]">
                        {t.authorName} · {t.businessName} ({t.city})
                      </p>
                      <p className="mt-1 text-xs text-[var(--vala-muted)]">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleTestimonial(t)}
                        className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                          t.status === "published"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {t.status === "published" ? "Publicado" : "Borrador"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTestimonial(t.id)}
                        aria-label="Eliminar testimonio"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ===================== TAB 4: SETTINGS & API V1 ===================== */}
        {activeTab === "settings" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {settings && (
              <form
                onSubmit={handleSaveSettings}
                className="vala-card space-y-4 rounded-2xl p-6 lg:col-span-6"
              >
                <h2 className="text-lg font-extrabold text-[var(--vala-indigo)]">
                  Configuración comercial del sitio
                </h2>
                <div>
                  <label className="block text-xs font-bold text-[var(--vala-indigo)]">
                    Número WhatsApp Business (formato internacional, ej. 584121234567)
                  </label>
                  <input
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappNumber: e.target.value })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--vala-indigo)]">
                    Mensaje predeterminado de WhatsApp
                  </label>
                  <input
                    value={settings.whatsappDefaultMessage}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappDefaultMessage: e.target.value })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
                  />
                </div>
                <div className="rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-[var(--vala-indigo)]">
                      Tasa oficial BCV (actualización diaria automática vía DolarAPI)
                    </label>
                    <button
                      type="button"
                      disabled={syncingBcv}
                      onClick={handleSyncBcv}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--vala-violet)]/25 bg-white px-2.5 text-xs font-extrabold text-[var(--vala-violet)] hover:bg-[var(--vala-violet)]/5 disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${syncingBcv ? "animate-spin" : ""}`} />
                      {syncingBcv ? "Sincronizando..." : "Sincronizar DolarAPI"}
                    </button>
                  </div>
                  <input
                    type="number"
                    step="0.0001"
                    value={settings.bcvReferenceRate}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bcvReferenceRate: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    className="tabular-nums-strict mt-2 min-h-[44px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-sm"
                  />
                  <p className="mt-1.5 text-[11px] text-[var(--vala-muted)]">
                    Fuente actual:{" "}
                    <strong className="text-[var(--vala-indigo)]">
                      {settings.bcvRateSource === "dolarapi_bcv"
                        ? "DolarAPI BCV Oficial"
                        : settings.bcvRateSource === "manual"
                          ? "Ajuste manual (se resincroniza mañana)"
                          : "Respaldo inicial"}
                    </strong>
                    {settings.bcvRateSyncedDay ? ` · Día: ${settings.bcvRateSyncedDay}` : ""}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--vala-indigo)]">
                    Correo de soporte / contacto
                  </label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, supportEmail: e.target.value })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="vala-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                >
                  <Save className="h-4 w-4" />
                  {savingSettings ? "Guardando..." : "Guardar cambios"}
                </button>
              </form>
            )}

            {/* External REST API Documentation Card */}
            <div className="vala-card-dark rounded-2xl p-6 text-white lg:col-span-6">
              <div className="flex items-center gap-2 text-[var(--vala-cyan-bright)]">
                <Code2 className="h-5 w-5" />
                <h2 className="text-lg font-extrabold">
                  API REST Externa (`/api/v1`)
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Conecta tu plataforma externa de evaluación comercial y aprobación bancaria de terminales usando el header{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[var(--vala-cyan-bright)]">
                  Authorization: Bearer &lt;EXTERNAL_API_KEY&gt;
                </code>
                .
              </p>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="rounded-xl bg-white/8 p-3">
                  <p className="font-mono font-bold text-[var(--vala-cyan-bright)]">
                    GET /api/v1/leads?status=nuevo&amp;externalStatus=pendiente
                  </p>
                  <p className="mt-1 text-white/70">Lista paginada filtrable por estado, giro y `updatedSince`.</p>
                </div>
                <div className="rounded-xl bg-white/8 p-3">
                  <p className="font-mono font-bold text-[var(--vala-cyan-bright)]">
                    PATCH /api/v1/leads/:id
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-black/35 p-2.5 font-mono text-[11px] text-emerald-200">
{`{
  "status": "en_evaluacion_bancaria",
  "externalRef": "SOL-BCO-2026-084",
  "externalStatus": "en_revision_bancaria",
  "commercialMetadata": {
    "banco": "Mercantil",
    "terminalAsignado": "Newland N950S"
  },
  "note": "Expediente recibido en mesa de aprobación"
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== TAB 5: QA AUDITS ===================== */}
        {activeTab === "qa" && (
          <div className="mt-6">
            {qaLoading && !qaReport ? (
              <div className="vala-card flex min-h-[260px] items-center justify-center rounded-2xl">
                <Loader2 className="h-7 w-7 animate-spin text-[var(--vala-violet)]" />
              </div>
            ) : (
              <QaAuditDashboard
                report={qaReport}
                source={qaSource}
                onRefresh={() => void fetchQaReport(true)}
                refreshing={qaLoading}
              />
            )}
          </div>
        )}
      </main>

      {/* ===================== LEAD DETAIL DRAWER ===================== */}
      {(selectedLead || detailLoading) && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--vala-indigo)]">
                  {selectedLead?.fullName ?? "Cargando..."}
                </h2>
                {selectedLead && (
                  <p className="text-xs text-[var(--vala-muted)]">
                    {selectedLead.businessName || "Comercio"} · {selectedLead.whatsapp} ·{" "}
                    {BUSINESS_TYPE_LABELS[selectedLead.businessType]}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                aria-label="Cerrar detalle"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--vala-canvas)] text-[var(--vala-indigo)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedLead && (
              <div className="mt-5 space-y-6">
                {/* Acquisition Wizard Summary Badge (if lead came through multi-step flow) */}
                {(() => {
                  const acq = selectedLead.commercialMetadata?.acquisition as
                    | {
                        wantsPosTerminal?: boolean;
                        bank?: string | null;
                        newlandModel?: string | null;
                        summary?: string;
                      }
                    | undefined;
                  if (!acq || typeof acq !== "object") return null;
                  return (
                    <div className="rounded-2xl border border-[var(--vala-violet)]/20 bg-[var(--vala-violet)]/5 p-3.5 text-xs">
                      <p className="font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                        Flujo de adquisición multipasos
                      </p>
                      <p className="mt-1 font-bold text-[var(--vala-indigo)]">
                        {acq.summary ||
                          (acq.wantsPosTerminal
                            ? "Terminal Smart POS"
                            : "App en Tablet / Smartphone Android")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[var(--vala-indigo)]">
                          Modalidad: {acq.wantsPosTerminal ? "Punto de Venta (Smart POS)" : "Tablet / Teléfono Android"}
                        </span>
                        {acq.bank && (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[var(--vala-indigo)]">
                            Banco: {acq.bank}
                          </span>
                        )}
                        {acq.newlandModel && (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[var(--vala-indigo)]">
                            Modelo: {acq.newlandModel}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Private Smart POS Demo Authorization Card */}
                {(() => {
                  const demoMeta = selectedLead.commercialMetadata?.demoAccess as
                    | {
                        authorized?: boolean;
                        revoked?: boolean;
                        authorizedBy?: string;
                        expiresAt?: string;
                        accessPath?: string;
                      }
                    | undefined;
                  const demoRequested = Boolean(
                    selectedLead.commercialMetadata?.demoAccessRequested ||
                      selectedLead.source === "web_demo_request",
                  );
                  const isActive = Boolean(
                    demoMeta?.authorized &&
                      !demoMeta?.revoked &&
                      demoMeta?.accessPath &&
                      (!demoMeta.expiresAt ||
                        new Date(demoMeta.expiresAt).getTime() > Date.now()),
                  );
                  const fullDemoUrl =
                    demoMeta?.accessPath && typeof window !== "undefined"
                      ? `${window.location.origin}${demoMeta.accessPath}`
                      : demoMeta?.accessPath || "";
                  const sendDemoWaHref = fullDemoUrl
                    ? buildWhatsappUrl(
                        selectedLead.whatsapp,
                        `Hola ${selectedLead.fullName}, ya autorizamos tu acceso privado a la demo interactiva de VALA POS en Smart POS. Ingresa desde este enlace (vigente por 7 días): ${fullDemoUrl}`,
                      )
                    : "";

                  return (
                    <div className="rounded-2xl border border-[var(--vala-indigo)]/15 bg-white p-4 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]">
                            <DemoLockIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                              Demo Privada Smart POS
                            </p>
                            <p className="text-[11px] text-[var(--vala-muted)]">
                              Autorización administrativa de enlace temporal
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                            isActive
                              ? "bg-emerald-100 text-emerald-900"
                              : demoMeta?.revoked
                                ? "bg-rose-100 text-rose-900"
                                : demoRequested
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-[var(--vala-canvas)] text-[var(--vala-muted)]"
                          }`}
                        >
                          {isActive
                            ? "Autorizada"
                            : demoMeta?.revoked
                              ? "Revocada"
                              : demoRequested
                                ? "Solicitada"
                                : "Sin autorizar"}
                        </span>
                      </div>

                      {isActive && demoMeta?.accessPath && (
                        <div className="mt-3 space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                          <p className="text-[11px] font-bold text-emerald-950">
                            Vigente hasta:{" "}
                            {demoMeta.expiresAt
                              ? new Date(demoMeta.expiresAt).toLocaleString("es-VE")
                              : "7 días"}
                            {demoMeta.authorizedBy ? ` · Por ${demoMeta.authorizedBy}` : ""}
                          </p>
                          <p className="break-all rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] text-[var(--vala-indigo)]">
                            {fullDemoUrl}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopyDemoLink(demoMeta.accessPath!)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-canvas)]"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Copiar enlace
                            </button>
                            <a
                              href={sendDemoWaHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F7A43] px-3 text-xs font-bold text-white hover:bg-[#0C6537]"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                              Enviar por WhatsApp
                            </a>
                            <button
                              type="button"
                              disabled={authorizingDemo}
                              onClick={() => void handleRevokeDemo(selectedLead.id)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 text-xs font-bold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Revocar
                            </button>
                          </div>
                        </div>
                      )}

                      {!isActive && (
                        <div className="mt-3">
                          <button
                            type="button"
                            disabled={authorizingDemo}
                            onClick={() => void handleAuthorizeDemo(selectedLead.id)}
                            className="vala-btn-primary inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold disabled:opacity-60"
                          >
                            {authorizingDemo ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                            )}
                            {authorizingDemo
                              ? "Generando enlace autorizado..."
                              : "Autorizar acceso a demo Smart POS (7 días)"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Status & External Commercial Sync */}
                <div className="space-y-3 rounded-2xl bg-[var(--vala-canvas)] p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[var(--vala-muted)]">
                        Estado interno
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {LEAD_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[var(--vala-muted)]">
                        Estado aprobación externa
                      </label>
                      <select
                        value={editExternalStatus}
                        onChange={(e) =>
                          setEditExternalStatus(e.target.value as ExternalApprovalStatus)
                        }
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold"
                      >
                        {EXTERNAL_APPROVAL_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {EXTERNAL_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[var(--vala-muted)]">
                      Referencia externa (expediente plataforma/banco)
                    </label>
                    <input
                      value={editExternalRef}
                      onChange={(e) => setEditExternalRef(e.target.value)}
                      placeholder="Ej. EXP-2026-00142"
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[var(--vala-muted)]">
                      Metadatos comerciales (JSON extensible)
                    </label>
                    <textarea
                      rows={3}
                      value={editMetadataText}
                      onChange={(e) => setEditMetadataText(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white p-2.5 font-mono text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingLead}
                    onClick={() => void handleSaveLead()}
                    className="vala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-xs font-extrabold"
                  >
                    <Save className="h-4 w-4" />
                    {savingLead ? "Guardando..." : "Guardar actualización"}
                  </button>
                </div>

                {/* Attachments R2 */}
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--vala-indigo)]">
                      <Paperclip className="h-4 w-4" />
                      Recaudos / Adjuntos ({selectedLead.attachments.length})
                    </h3>
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--vala-indigo)] px-3 text-xs font-bold text-white">
                      {uploadingAttachment ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Subir recaudo
                      <input
                        type="file"
                        className="sr-only"
                        onChange={handleUploadAttachment}
                      />
                    </label>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    {selectedLead.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] px-3 py-2 text-xs"
                      >
                        <a
                          href={`/api/admin/leads/${selectedLead.id}/attachments/${att.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 truncate font-bold text-[var(--vala-indigo)] hover:underline"
                        >
                          <FileText className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
                          <span className="truncate">{att.fileName}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleDeleteAttachment(att.id)}
                          className="ml-2 text-rose-700 hover:underline"
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--vala-indigo)]">
                    Bitácora de seguimiento ({selectedLead.notes.length})
                  </h3>
                  <form onSubmit={handleAddNote} className="mt-2 flex gap-2">
                    <input
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Registrar nota de seguimiento..."
                      className="min-h-[42px] flex-1 rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] rounded-xl bg-[var(--vala-indigo)] px-3.5 text-xs font-bold text-white"
                    >
                      Agregar
                    </button>
                  </form>

                  <div className="mt-3 space-y-2">
                    {selectedLead.notes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-[var(--vala-indigo)]/8 bg-[var(--vala-canvas)] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-[var(--vala-muted)]">
                          <span>
                            {n.authorName} ({n.authorSource})
                          </span>
                          <span>{new Date(n.createdAt).toLocaleString("es-VE")}</span>
                        </div>
                        <p className="mt-1 text-[var(--vala-ink)]">{n.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
