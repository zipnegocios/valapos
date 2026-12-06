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
      <div className="min-h-screen bg-[var(--vala-canvas)] pb-24 text-[var(--vala-ink)] md:pb-0">
        {/* 1. Frosted / Liquid Glass Navigation (Desktop Floating Sidebar + Mobile Tab Bar & Nested Bottom Sheets) */}
        <LandingNavigation
          bcvRate={settings.bcvReferenceRate}
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappDefaultMessage}
        />

        <main className="md:pl-[92px]">
          {/* 1. Hero Directo: Solución 360° sin lápiz ni papel + Slider Smart POS / Smartphone-Tablet */}
          <HeroSection
            heroSlot={mediaBySlot.hero_smartpos}
            bcvRate={settings.bcvReferenceRate}
            whatsappNumber={settings.whatsappNumber}
            whatsappMessage={settings.whatsappDefaultMessage}
          />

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

        <div className="md:pl-[92px]">
          <LandingFooter
            companyLegalName={settings.companyLegalName}
            supportEmail={settings.supportEmail}
          />
        </div>

        {/* 10. Botón Flotante Inteligente de WhatsApp */}
        <FloatingWhatsApp
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappDefaultMessage}
        />
      </div>
    </AcquisitionModalProvider>
  );
}
