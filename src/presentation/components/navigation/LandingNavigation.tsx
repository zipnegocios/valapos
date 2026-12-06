"use client";

import { useEffect, useState } from "react";
import { DesktopGlassSidebar } from "@/presentation/components/navigation/DesktopGlassSidebar";
import { MobileGlassNav } from "@/presentation/components/navigation/MobileGlassNav";
import {
  VALA_NAV_SECTIONS,
  type NavSectionId,
} from "@/presentation/components/navigation/vala-nav-data";

export function LandingNavigation({
  bcvRate,
  whatsappNumber,
  whatsappMessage,
}: {
  bcvRate: number;
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const [activeSection, setActiveSection] = useState<NavSectionId>("hero");

  useEffect(() => {
    const ids = VALA_NAV_SECTIONS.map((s) => s.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.1, 0.3, 0.55],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <DesktopGlassSidebar
        activeSection={activeSection}
        bcvRate={bcvRate}
        whatsappNumber={whatsappNumber}
        whatsappMessage={whatsappMessage}
      />
      <MobileGlassNav
        activeSection={activeSection}
        bcvRate={bcvRate}
        whatsappNumber={whatsappNumber}
        whatsappMessage={whatsappMessage}
      />
    </>
  );
}
