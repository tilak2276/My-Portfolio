import { useEffect, useState } from "react";

export const NAV_SECTIONS = [
  { id: "About", label: "About" },
  { id: "Skills", num: "01", label: "Skills" },
  { id: "Experience", num: "02", label: "Experience" },
  { id: "Projects", num: "03", label: "Projects" },
  { id: "Education", num: "04", label: "Education" },
  { id: "Playground", num: "05", label: "Playground" },
  { id: "Contact", num: "06", label: "Contact" },
];

export function useActiveSection({
  sections = NAV_SECTIONS,
  offsetRatio = 0.38,
  enabled = true,
} = {}) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");

  useEffect(() => {
    if (!enabled || !sections.length) return undefined;

    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * offsetRatio;
      let current = sections[0].id;

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) {
          current = section.id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        current = sections[sections.length - 1].id;
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections, offsetRatio, enabled]);

  return activeId;
}

export default useActiveSection;
