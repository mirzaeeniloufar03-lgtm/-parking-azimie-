import { Mail, Car } from "lucide-react";
import { siteConfig } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--color-line)] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand)] text-white">
            <Car className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">
              {siteConfig.name}
            </p>
            <p className="mt-0.5 text-sm text-[var(--color-muted-ink)]">
              {siteConfig.tagline}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <p className="text-sm text-[var(--color-muted-ink)]">
            Developed by{" "}
            <span className="font-medium text-[var(--color-ink)]">
              {siteConfig.developerName}
            </span>
          </p>
          <a
            href={`mailto:${siteConfig.developerEmail}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-dark)]"
          >
            <Mail className="h-4 w-4" />
            {siteConfig.developerEmail}
          </a>
          <p className="text-xs text-[var(--color-muted-ink)]">
            Built with Next.js · &copy; {year}
          </p>
        </div>
      </div>
    </footer>
  );
}
