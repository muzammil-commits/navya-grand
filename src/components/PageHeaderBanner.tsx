import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderBannerProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageHeaderBanner({
  eyebrow,
  title,
  description,
  breadcrumbs,
}: PageHeaderBannerProps) {
  return (
    <section className="bg-gradient-to-r from-[#FF2B0B] via-[#F51F0A] to-[#C91D0B] text-white relative overflow-hidden shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-white/80 mb-3"
        >
          <Link href="/" className="hover:text-white hover:underline transition-colors font-medium">
            Home
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3.5 h-3.5 opacity-70" />
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="hover:text-white hover:underline transition-colors font-medium"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-white font-bold">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        {eyebrow && (
          <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-white font-bold mb-1.5 opacity-90">
            {eyebrow}
          </p>
        )}
        <h1 className="heading-section font-display font-bold text-white drop-shadow-xs">
          {title}
        </h1>
        {description && (
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-white/95 leading-relaxed font-normal">
            {description}
          </p>
        )}
      </div>

      {/* Clean wave bottom transition to page background (#FFF8F5) */}
      <div className="w-full overflow-hidden leading-none -mb-px">
        <svg
          viewBox="0 0 1440 36"
          className="w-full h-5 sm:h-7 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,20 C480,44 960,2 1440,24 L1440,36 L0,36 Z"
            fill="#FFF8F5"
          />
        </svg>
      </div>
    </section>
  );
}
