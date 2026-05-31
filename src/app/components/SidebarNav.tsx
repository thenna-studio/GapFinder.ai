"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutDashboard, Lightbulb, Layers, MessageSquare } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { label: "Dashboard",      href: "/",             sectionId: null,          icon: LayoutDashboard },
  { label: "Opportunities",  href: "/#opportunities", sectionId: "opportunities", icon: Lightbulb },
  { label: "Detected Gaps",  href: "/#gaps",          sectionId: "gaps",          icon: Layers },
  { label: "Raw Feedback",   href: "/#comments",      sectionId: "comments",      icon: MessageSquare },
];

export default function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const isHomePage = pathname === "/";

  // Scroll spy effect
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection(null);
      return;
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180; // offset so it triggers slightly before section hits top

      const opportunitiesEl = document.getElementById("opportunities");
      const gapsEl = document.getElementById("gaps");
      const commentsEl = document.getElementById("comments");

      const oppTop = opportunitiesEl ? opportunitiesEl.offsetTop : Infinity;
      const gapsTop = gapsEl ? gapsEl.offsetTop : Infinity;
      const commentsTop = commentsEl ? commentsEl.offsetTop : Infinity;

      if (scrollPosition >= commentsTop) {
        setActiveSection("comments");
      } else if (scrollPosition >= gapsTop) {
        setActiveSection("gaps");
      } else if (scrollPosition >= oppTop) {
        setActiveSection("opportunities");
      } else {
        setActiveSection(null);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once to initialize
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string | null) => {
    if (!isHomePage) {
      // If we are on a details page, let the default Link behavior navigate us back
      return;
    }

    e.preventDefault();
    if (sectionId === null) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveSection(null);
      router.push("/");
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        // scroll slightly above to account for any sticky headers if applicable
        const yOffset = -20; 
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
        setActiveSection(sectionId);
        router.push(`/#${sectionId}`);
      }
    }
  };

  const isActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (!isHomePage) {
      // If not on homepage, only highlight Dashboard if path matches exactly
      return item.sectionId === null && pathname === "/";
    }
    if (item.sectionId === null) return activeSection === null;
    return activeSection === item.sectionId;
  };

  return (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={(e) => handleNavClick(e, item.sectionId)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              active
                ? "text-white bg-white/5 border border-white/5 shadow-inner"
                : "text-muted-foreground hover:text-white hover:bg-white/5 hover:border-white/5 border border-transparent"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground/75"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
