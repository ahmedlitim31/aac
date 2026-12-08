import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";

import {
  courseExercises,
  examTipsBox,
  type CourseExercise,
  type ExerciseQuestion,
} from "@/content/cahierExercices";

export const Route = createFileRoute("/exercices")({
  component: ExercicesPage,
});

type SkillFilter = "all" | ExerciseQuestion["skill"];

const SKILL_FILTERS: Array<{ id: SkillFilter; label: string }> = [
  { id: "all", label: "Toutes les questions" },
  { id: "Correction et invariant de boucle", label: "Invariant" },
  { id: "Calculer le coût d'un algorithme", label: "Coût exact" },
  { id: "Meilleur cas, pire cas, cas moyen", label: "Cas (Min/Max/Moy)" },
  { id: "Résoudre une récurrence", label: "Récurrences" },
  { id: "Notations asymptotiques O, Ω, Θ", label: "O, Ω, Θ" },
  { id: "Conception & déroulement", label: "Conception & trace" },
];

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

function ExercicesToc({
  exercises,
  activeId,
  onSelectExercise,
}: {
  exercises: CourseExercise[];
  activeId: string;
  onSelectExercise: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  return (
    <nav aria-label="Liste des exercices" className="space-y-6 font-serif text-[15px]">
      <div>
        <div className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Chapitres, TDs &amp; Test
        </div>
        <ul className="space-y-1.5 border-l border-border">
          {exercises.map((exo) => {
            const isActive = exo.id === activeId;
            return (
              <li key={exo.id}>
                <a
                  href={`#${exo.id}`}
                  data-toc-id={exo.id}
                  onClick={(e) => onSelectExercise(e, exo.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`-ml-px block border-l-2 py-1 pl-3.5 leading-snug transition-colors ${
                    isActive
                      ? "border-primary font-semibold text-primary"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  {exo.title}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

function ExercicesPage() {
  const [activeId, setActiveId] = useState<string>(courseExercises[0]?.id ?? "exo-fibonacci");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [skillFilter, setSkillFilter] = useState<SkillFilter>("all");
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const desktopTocRef = useRef<HTMLDivElement>(null);
  const mobileTocRef = useRef<HTMLDivElement>(null);
  const scrollLockRef = useRef<{ id: string; until: number } | null>(null);

  const visibleExercises = useMemo(() => {
    const mapped = courseExercises.map((exo) => ({
      ...exo,
      questions:
        skillFilter === "all"
          ? exo.questions
          : exo.questions.filter((q) => q.skill === skillFilter),
    }));
    return skillFilter === "all" ? mapped : mapped.filter((exo) => exo.questions.length > 0);
  }, [skillFilter]);

  useEffect(() => {
    const elements = visibleExercises
      .map((exo) => document.getElementById(exo.id))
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
  }, [visibleExercises]);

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

  const handleSelectExercise = useCallback((e: MouseEvent<HTMLAnchorElement>, id: string) => {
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

  const toggleTrainingMode = () => {
    setHideAnswers((prev) => {
      const next = !prev;
      if (!next) {
        setRevealedIds({});
      }
      return next;
    });
  };

  const toggleRevealQuestion = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeExercise = visibleExercises.find((exo) => exo.id === activeId) ?? visibleExercises[0];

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
              {activeExercise ? activeExercise.title : "Exercices"}
            </span>
            <span className="shrink-0 text-xs uppercase tracking-wider text-primary">
              {mobileMenuOpen ? "Fermer" : "Exercices"}
            </span>
          </button>
          <div className="flex shrink-0 items-center gap-3 font-serif text-xs">
            <Link
              to="/"
              className="text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap"
            >
              Guide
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
            <ExercicesToc
              exercises={visibleExercises}
              activeId={activeExercise?.id ?? activeId}
              onSelectExercise={handleSelectExercise}
            />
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
                to="/"
                className="block py-0.5 text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap"
              >
                Guide du cours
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
                Sommaire · Exercices
              </div>
            </div>
            <ExercicesToc
              exercises={visibleExercises}
              activeId={activeExercise?.id ?? activeId}
              onSelectExercise={handleSelectExercise}
            />
          </div>
        </aside>

        {/* Main book-style reading column */}
        <main className="min-w-0 max-w-[78ch]">
          <header className="mb-10 border-b border-border pb-8 font-serif">
            <p className="mb-2 text-[13px] font-semibold uppercase tracking-widest text-primary">
              Cahier d'entraînement — Tous les algorithmes du cours
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Exercices corrigés complets
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Tous les algorithmes des chapitres du cours, TD1, TD2 et du sujet de test, mappés
              exactement avec leurs questions d'origine.
            </p>

            {/* Controls bar: plain text filter links + hide/show answers toggle */}
            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 pt-2 font-serif text-sm print:hidden">
              <div
                className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5"
                role="group"
                aria-label="Filtrer par type de question"
              >
                {SKILL_FILTERS.map((flt) => {
                  const active = skillFilter === flt.id;
                  return (
                    <button
                      key={flt.id}
                      type="button"
                      onClick={() => setSkillFilter(flt.id)}
                      aria-pressed={active}
                      className={`cursor-pointer whitespace-nowrap transition-colors ${
                        active
                          ? "font-semibold text-primary underline underline-offset-4"
                          : "text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                      }`}
                    >
                      {flt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={toggleTrainingMode}
                className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:text-primary hover:underline whitespace-nowrap shrink-0"
              >
                {hideAnswers ? (
                  <>
                    <Eye className="h-3.5 w-3.5 text-primary" />
                    <span>Afficher les corrigés</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5 text-primary" />
                    <span>Masquer les corrigés</span>
                  </>
                )}
              </button>
            </div>
          </header>

          <article className="book">
            {examTipsBox}

            <div className="space-y-20">
              {visibleExercises.map((exo, idx) => (
                <section
                  key={exo.id}
                  id={exo.id}
                  className={
                    idx > 0
                      ? "scroll-mt-20 border-t border-border pt-14 lg:scroll-mt-10"
                      : "scroll-mt-20 lg:scroll-mt-10"
                  }
                >
                  <div className="mb-1.5 font-serif text-xs font-medium text-primary">
                    {exo.subtitle}
                  </div>
                  <h2>{exo.title}</h2>
                  {exo.statement}
                  {exo.pseudocode && (
                    <pre>
                      <code>{exo.pseudocode}</code>
                    </pre>
                  )}

                  <div className="space-y-8">
                    {exo.questions.map((q, qIdx) => {
                      const isShown = !hideAnswers || Boolean(revealedIds[q.id]);
                      return (
                        <div key={q.id} className="pt-1">
                          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                              <h3 className="!my-0">
                                Question {qIdx + 1} · {q.source}
                              </h3>
                              <div className="mt-0.5 font-serif text-xs text-muted-foreground">
                                Compétence : {q.skill}
                              </div>
                            </div>
                            {hideAnswers && (
                              <button
                                type="button"
                                onClick={() => toggleRevealQuestion(q.id)}
                                className="cursor-pointer font-serif text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80 whitespace-nowrap shrink-0 print:hidden"
                              >
                                {isShown ? "Masquer la réponse" : "Voir la réponse"}
                              </button>
                            )}
                          </div>

                          <div className="text-foreground">{q.prompt}</div>

                          {isShown ? (
                            <div className="mt-3 rounded-[var(--radius)] border border-border bg-card/55 px-5 py-4 [&>p:last-child]:mb-0 [&>ul:last-child]:mb-0 [&>ol:last-child]:mb-0 [&>aside:last-child]:mb-0">
                              <div className="mb-1.5 font-serif text-xs font-semibold uppercase tracking-widest text-primary">
                                Corrigé
                              </div>
                              {q.answer}
                            </div>
                          ) : (
                            <p className="mt-2 font-serif text-sm italic text-muted-foreground">
                              Corrigé masqué — essaie de répondre au brouillon puis clique sur «
                              Voir la réponse ».
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}
