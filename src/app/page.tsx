import { AcquisitionModalProvider } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { BusinessSelectorSection } from "@/presentation/components/landing/BusinessSelectorSection";
import { ChaosToControlSection } from "@/presentation/components/landing/ChaosToControlSection";
import { FloatingWhatsApp } from "@/presentation/components/landing/FloatingWhatsApp";
import { HardwareShowcaseSection } from "@/presentation/components/landing/HardwareShowcaseSection";
import { HeroSection } from "@/presentation/components/landing/HeroSection";
import { LandingFooter } from "@/presentation/components/landing/LandingFooter";
import { PillarsBentoSection } from "@/presentation/components/landing/PillarsBentoSection";
import { SimulatorPromoSection } from "@/presentation/components/landing/SimulatorPromoSection";
import { TrustFaqLeadSection } from "@/presentation/components/landing/TrustFaqLeadSection";
import { ValueAccentsSection } from "@/presentation/components/landing/ValueAccentsSection";
import { LandingNavigation } from "@/presentation/components/navigation/LandingNavigation";
import { ValaBoltIcon } from "@/presentation/components/shared/ValaIcons";
import { getPublicSiteData } from "@/presentation/lib/public-data";

export const dynamic = "force-dynamic";

const SIMULATOR_ENABLED = process.env.NEXT_PUBLIC_ENABLE_SIMULATOR !== "false";

export default async function HomePage() {
  const { settings, mediaBySlot, testimonials } = await getPublicSiteData();

  return (
    <AcquisitionModalProvider
      whatsappNumber={settings.whatsappNumber}
      whatsappMessage={settings.whatsappDefaultMessage}
    >
      <div className="vala-zinc-glass-canvas min-h-screen pb-32 text-[var(--vala-ink)] md:pb-0">
        {/* 1. Frosted / Liquid Glass Navigation (Desktop Floating Sidebar + Mobile Tab Bar & Nested Bottom Sheets) */}
        <LandingNavigation
          bcvRate={settings.bcvReferenceRate}
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappDefaultMessage}
        />

        <main className="md:pl-[104px] md:pr-8 lg:pl-[112px] lg:pr-12 xl:pr-16">
          {/* 1. Hero Directo: Logo animado + Titular + Slider Smart POS / Smartphone-Tablet */}
          <HeroSection
            heroSlot={mediaBySlot.hero_smartpos}
            bcvRate={settings.bcvReferenceRate}
            bcvEuroRate={settings.bcvEuroReferenceRate}
            whatsappNumber={settings.whatsappNumber}
            whatsappMessage={settings.whatsappDefaultMessage}
          />

          {/* 1b. Banda editorial centrada — Propuesta 360° con rayo Lottie intersectando la línea superior */}
          <section
            aria-label="Propuesta de valor VALA POS"
            className="relative px-4 py-10 sm:px-6 sm:py-14 md:px-0 lg:py-16"
          >
            <div className="mx-auto max-w-4xl border-b border-[var(--vala-indigo)]/10 pb-8 text-center sm:pb-10">
              <div className="mb-7 flex items-center justify-center gap-4 sm:mb-8">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--vala-indigo)]/15 to-[var(--vala-indigo)]/20"
                />
                <span
                  data-vala-bolt-trigger
                  className="vala-glass-pill inline-flex h-12 w-12 items-center justify-center rounded-full p-2 shadow-[0_10px_24px_-8px_rgba(38,17,131,0.24)]"
                >
                  <ValaBoltIcon tone="brand" loop className="h-7 w-7" />
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--vala-indigo)]/15 to-[var(--vala-indigo)]/20"
                />
              </div>

              <p className="text-xl font-medium leading-relaxed tracking-tight text-[var(--vala-ink)]/85 sm:text-2xl lg:text-[1.7rem] lg:leading-[1.45]">
                Una{" "}
                <strong className="font-bold text-[var(--vala-indigo)]">
                  solución 360° de bolsillo
                </strong>{" "}
                para comercios en Venezuela: cobra en{" "}
                <strong className="font-bold text-[var(--vala-indigo)]">
                  USD y bolívares
                </strong>{" "}
                con tasa BCV al día, valida{" "}
                <strong className="font-bold text-[var(--vala-indigo)]">
                  Pago Móvil automáticamente
                </strong>{" "}
                con los bancos asociados y lleva tu inventario, gastos, fiados y cierre de caja en un solo sitio.
              </p>
            </div>
          </section>

          {/* 2. Dolores Reales ("Del caos diario al orden en vivo") */}
          <ChaosToControlSection bcvRate={settings.bcvReferenceRate} />

          {/* 3. Eje 1 — Identificación por Tipo de Comercio */}
          <BusinessSelectorSection
            mediaBySlot={mediaBySlot}
            bcvRate={settings.bcvReferenceRate}
          />

          {/* 4. Eje 2 — Cómo te alivia el día (3 Pilares interactivos simplificados) */}
          <PillarsBentoSection bcvRate={settings.bcvReferenceRate} />

          {/* 5. VALI IA en lenguaje criollo, Alertas y Respaldo Operativo */}
          <ValueAccentsSection bcvRate={settings.bcvReferenceRate} />

          {/* 6. Flexibilidad de Equipo: Smart POS Newland (N950S, N750, N950K) o tu Android */}
          <HardwareShowcaseSection
            mediaBySlot={mediaBySlot}
            whatsappNumber={settings.whatsappNumber}
          />

          {/* 7. Filtro Exclusivo: Solicitud de Acceso a Demo Privada en Smart POS */}
          {SIMULATOR_ENABLED && (
            <SimulatorPromoSection
              previewSlot={mediaBySlot.simulator_preview}
              bcvRate={settings.bcvReferenceRate}
            />
          )}

          {/* 8. Confianza, Preguntas Frecuentes y Solicitud Rápida Multipasos */}
          <TrustFaqLeadSection
            testimonials={testimonials}
            whatsappNumber={settings.whatsappNumber}
            whatsappMessage={settings.whatsappDefaultMessage}
            companyLegalName={settings.companyLegalName}
          />
        </main>

        <LandingFooter
          companyLegalName={settings.companyLegalName}
          supportEmail={settings.supportEmail}
        />

        {/* 10. Botón Flotante Inteligente de WhatsApp */}
        <FloatingWhatsApp
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappDefaultMessage}
        />
      </div>
    </AcquisitionModalProvider>
  );
}
