import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";

import type { Part } from "@/components/book";
import { algorithmes } from "@/content/algorithmes";
import { exercices } from "@/content/exercices";
import { fondements } from "@/content/fondements";
import { synthese } from "@/content/synthese";

const parts: Part[] = [fondements, algorithmes, exercices, synthese];
const allChapters = parts.flatMap((part) => part.chapters);

export const Route = createFileRoute("/")({
  component: Index,
});

function scrollTocLinkIntoView(container: HTMLElement | null, id: string, smooth: boolean) {
  if (!container || typeof container.scrollTo !== "function") return;
  const selectorId =
    typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(id) : id;
  const activeLink = container.querySelector<HTMLElement>(`[data-toc-id="${selectorId}"]`);
  if (!activeLink) return;

  const containerRect = container.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  const linkTop = linkRect.top - containerRect.top + container.scrollTop;
  const linkBottom = linkTop + linkRect.height;
  const viewTop = container.scrollTop;
  const viewBottom = viewTop + container.clientHeight;
  const padding = 48;

  if (linkTop < viewTop + padding || linkBottom > viewBottom - padding) {
    const targetTop = Math.max(0, linkTop - container.clientHeight / 2 + linkRect.height / 2);
    container.scrollTo({
      top: targetTop,
      behavior: smooth ? "smooth" : "auto",
    });
  }
}

function TableOfContents({
  activeId,
  onSelectChapter,
}: {
  activeId: string;
  onSelectChapter: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  return (
    <nav aria-label="Table des matières" className="space-y-6 font-serif text-[15px]">
      {parts.map((part, partIndex) => (
        <div key={part.title}>
          <div className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {partIndex + 1}. {part.title}
          </div>
          <ul className="space-y-1.5 border-l border-border">
            {part.chapters.map((chapter) => {
              const isActive = chapter.id === activeId;
              return (
                <li key={chapter.id}>
                  <a
                    href={`#${chapter.id}`}
                    data-toc-id={chapter.id}
                    onClick={(e) => onSelectChapter(e, chapter.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`-ml-px block border-l-2 py-1 pl-3.5 leading-snug transition-colors ${
                      isActive
                        ? "border-primary font-semibold text-primary"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    {chapter.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Index() {
  const [activeId, setActiveId] = useState<string>(allChapters[0]?.id ?? "algorithme");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const desktopTocRef = useRef<HTMLDivElement>(null);
  const mobileTocRef = useRef<HTMLDivElement>(null);
  const scrollLockRef = useRef<{ id: string; until: number } | null>(null);

  useEffect(() => {
    const elements = allChapters
      .map((chapter) => document.getElementById(chapter.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    let rafId = 0;

    const updateActiveFromScroll = () => {
      rafId = 0;

      const lock = scrollLockRef.current;
      if (lock) {
        if (Date.now() < lock.until) {
          const targetEl = document.getElementById(lock.id);
          const expectedTop = window.innerWidth >= 1024 ? 40 : 80;
          if (targetEl && Math.abs(targetEl.getBoundingClientRect().top - expectedTop) <= 6) {
            scrollLockRef.current = null;
          } else {
            setActiveId((prev) => (prev === lock.id ? prev : lock.id));
            return;
          }
        } else {
          scrollLockRef.current = null;
        }
      }

      const docEl = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 4;
      if (atBottom) {
        const last = elements[elements.length - 1];
        if (last) {
          setActiveId((prev) => (prev === last.id ? prev : last.id));
        }
        return;
      }

      const triggerOffset = window.innerWidth >= 1024 ? 140 : 120;
      let currentId = elements[0]!.id;

      for (const el of elements) {
        if (el.getBoundingClientRect().top <= triggerOffset) {
          currentId = el.id;
        } else {
          break;
        }
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    const clearLockOnUserInput = () => {
      scrollLockRef.current = null;
    };

    updateActiveFromScroll();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("wheel", clearLockOnUserInput, { passive: true });
    window.addEventListener("touchstart", clearLockOnUserInput, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("wheel", clearLockOnUserInput);
      window.removeEventListener("touchstart", clearLockOnUserInput);
    };
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scrollTocLinkIntoView(desktopTocRef.current, activeId, !prefersReduced);
  }, [activeId]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    scrollTocLinkIntoView(mobileTocRef.current, activeId, false);
  }, [mobileMenuOpen, activeId]);

  const handleSelectChapter = useCallback((e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setActiveId(id);
    scrollLockRef.current = { id, until: Date.now() + 900 };

    const target = document.getElementById(id);
    if (target) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }

    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  }, []);

  const activeChapter = allChapters.find((chapter) => chapter.id === activeId);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile sticky navigation */}
      <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-xs lg:hidden print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left font-serif text-sm"
            aria-expanded={mobileMenuOpen}
          >
            <span className="truncate font-medium text-foreground">
              {activeChapter ? activeChapter.title : "Table des matières"}
            </span>
            <span className="shrink-0 text-xs uppercase tracking-wider text-primary">
              {mobileMenuOpen ? "Fermer" : "Sommaire"}
            </span>
          </button>
          <div className="flex shrink-0 items-center gap-3 font-serif text-xs">
            <Link
              to="/exercices"
              className="text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap"
            >
              Exercices
            </Link>
            <Link
              to="/invariant"
              className="text-primary underline-offset-4 hover:underline whitespace-nowrap"
            >
              Invariant
            </Link>
          </div>
        </div>
        {mobileMenuOpen && (
          <div
            ref={mobileTocRef}
            className="max-h-[70vh] overflow-y-auto border-t border-border bg-background px-5 py-4"
          >
            <TableOfContents activeId={activeId} onSelectChapter={handleSelectChapter} />
          </div>
        )}
      </div>

      <div className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10 lg:grid lg:grid-cols-[310px_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:py-14">
        {/* Desktop sticky Table of Contents */}
        <aside className="hidden lg:block print:hidden">
          <div
            ref={desktopTocRef}
            className="sticky top-10 max-h-[calc(100vh-5rem)] overflow-y-auto pr-5"
          >
            <nav
              aria-label="Autres pages"
              className="mb-6 space-y-1.5 border-b border-border pb-4 font-serif text-[15px]"
            >
              <Link
                to="/exercices"
                className="block py-0.5 text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap"
              >
                Exercices corrigés
              </Link>
              <Link
                to="/invariant"
                className="block py-0.5 text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap"
              >
                Atelier Invariant
              </Link>
            </nav>
            <div className="mb-6 border-b border-border pb-3 font-serif">
              <div className="text-[13px] font-semibold uppercase tracking-widest text-primary">
                Sommaire
              </div>
            </div>
            <TableOfContents activeId={activeId} onSelectChapter={handleSelectChapter} />
          </div>
        </aside>

        {/* Main book-style reading column */}
        <main className="min-w-0 max-w-[78ch]">
          <header className="mb-14 border-b border-border pb-8 font-serif">
            <p className="mb-2 text-[13px] font-semibold uppercase tracking-widest text-primary">
              Cahier de révision — Examen
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Algorithmique Avancée &amp; Complexité
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Les bases pour prouver et analyser un algorithme, les algorithmes du cours, un
              exercice corrigé par type de question, et la fiche de synthèse finale.
            </p>
          </header>

          <article className="book">
            {parts.map((part, partIndex) => (
              <section
                key={part.title}
                className={partIndex > 0 ? "mt-24 border-t border-border pt-14" : ""}
              >
                <div className="mb-10">
                  <div className="text-[13px] font-semibold uppercase tracking-widest text-primary">
                    Partie {partIndex + 1}
                  </div>
                  <div className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-foreground">
                    {part.title}
                  </div>
                </div>

                <div className="space-y-16">
                  {part.chapters.map((chapter) => (
                    <section
                      key={chapter.id}
                      id={chapter.id}
                      className="scroll-mt-20 lg:scroll-mt-10"
                    >
                      <h2>{chapter.title}</h2>
                      {chapter.body}
                    </section>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </main>
      </div>
    </div>
  );
}
