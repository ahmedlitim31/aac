import { Link, createFileRoute } from "@tanstack/react-router";

import { InvariantLab } from "@/components/InvariantLab";

export const Route = createFileRoute("/invariant")({
  component: InvariantPage,
});

function InvariantPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 3-zone Top Bar Contract */}
      <header className="border-b border-border bg-background/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4 sm:px-10 lg:px-12">
          <Link
            to="/"
            className="font-serif text-lg font-semibold tracking-tight text-foreground whitespace-nowrap shrink-0"
          >
            Algorithmique Avancée
          </Link>

          <nav
            aria-label="Navigation principale"
            className="flex flex-wrap items-center gap-x-6 gap-y-1 font-serif text-sm text-muted-foreground"
          >
            <Link
              to="/"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Guide complet
            </Link>
            <Link
              to="/exercices"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Exercices corrigés
            </Link>
            <Link
              to="/invariant"
              className="font-semibold text-primary underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Atelier Invariant
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10 lg:px-12 lg:py-12">
        <div className="mb-10 border-b border-border pb-8 font-serif">
          <p className="mb-2 text-xs font-medium tracking-wide text-primary">
            Atelier pratique · Comprendre par l'action
          </p>
          <h1
            className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Comprendre l'invariant de boucle en le manipulant
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Un invariant est juste une promesse vérifiée au début de chaque tour de boucle. Avance
            pas à pas, casse le code pour voir ce qui échoue, puis place la frontière toi-même.
          </p>
        </div>

        <InvariantLab />
      </main>
    </div>
  );
}
