import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

type StepControlsProps = {
  title: string;
  step: number;
  total: number;
  playing: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  explanation: ReactNode;
  children: ReactNode;
  extraControl?: ReactNode;
};

function AnimatedFrame({
  title,
  step,
  total,
  playing,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  explanation,
  children,
  extraControl,
}: StepControlsProps) {
  return (
    <MotionConfig reducedMotion="user">
      <figure className="my-6 rounded-[var(--radius)] border border-border bg-card/70 p-4 sm:p-6 print:hidden">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <div className="text-[12px] font-semibold uppercase tracking-widest text-primary">
              Animation interactive
            </div>
            <div className="font-serif text-base font-semibold text-foreground">{title}</div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-serif text-sm">
            {extraControl}
            <button
              type="button"
              onClick={onPrev}
              disabled={step === 0}
              aria-label="Étape précédente"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius)] border border-border bg-background text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-primary bg-primary px-3 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-opacity hover:opacity-90"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : step === total - 1 ? "Rejouer" : "Animer"}</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={step === total - 1}
              aria-label="Étape suivante"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius)] border border-border bg-background text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="Réinitialiser"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius)] border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <span className="ml-1.5 font-mono text-xs text-muted-foreground">
              {step + 1}/{total}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">{children}</div>

        <div className="mt-4 min-h-[3.5rem] rounded-[var(--radius)] border-l-2 border-primary bg-background/80 px-4 py-2.5 font-serif text-sm leading-relaxed text-foreground">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {explanation}
            </motion.div>
          </AnimatePresence>
        </div>
      </figure>
    </MotionConfig>
  );
}

function useStepPlayer(total: number, intervalMs = 1900) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= total - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, total, intervalMs]);

  const prev = () => {
    setPlaying(false);
    setStep((s) => Math.max(0, s - 1));
  };
  const next = () => {
    setPlaying(false);
    setStep((s) => Math.min(total - 1, s + 1));
  };
  const togglePlay = () => {
    if (step >= total - 1) {
      setStep(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };
  const reset = () => {
    setPlaying(false);
    setStep(0);
  };

  return { step, setStep, playing, setPlaying, prev, next, togglePlay, reset };
}

/* -------------------------------------------------------------------------- */
/* 1. Tri par insertion + invariant                                           */
/* -------------------------------------------------------------------------- */

type Tile = { id: string; val: number };

const INSERTION_STEPS: Array<{
  tiles: Tile[];
  sortedEnd: number;
  pivotId?: string;
  compareIdx?: number;
  explanation: string;
}> = [
  {
    tiles: [
      { id: "t5", val: 5 },
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 1,
    explanation:
      "Initialisation (j = 2) : la case [5] seule est déjà triée. L'invariant A[1..1] trié est vrai avant le début de la boucle.",
  },
  {
    tiles: [
      { id: "t5", val: 5 },
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 1,
    pivotId: "t2",
    compareIdx: 0,
    explanation:
      "Tour j = 2 : on prend pivot = 2. Comme 5 > 2, on va décaler 5 vers la droite pour faire de la place à 2.",
  },
  {
    tiles: [
      { id: "t2", val: 2 },
      { id: "t5", val: 5 },
      { id: "t4", val: 4 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 2,
    explanation: "2 est inséré devant 5. L'invariant est maintenu : A[1..2] = [2, 5] est trié.",
  },
  {
    tiles: [
      { id: "t2", val: 2 },
      { id: "t5", val: 5 },
      { id: "t4", val: 4 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 2,
    pivotId: "t4",
    compareIdx: 1,
    explanation:
      "Tour j = 3 : pivot = 4. 5 > 4 donc 5 glisse à droite ; puis 2 ≤ 4 : le while s'arrête aussitôt sans parcourir 2 !",
  },
  {
    tiles: [
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t5", val: 5 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 3,
    explanation: "4 prend sa place entre 2 et 5. Maintenant A[1..3] = [2, 4, 5] est trié.",
  },
  {
    tiles: [
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t5", val: 5 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 4,
    pivotId: "t6",
    compareIdx: 2,
    explanation:
      "Tour j = 4 : pivot = 6. Dès le 1er test, 5 ≤ 6 ! Aucun décalage nécessaire : c'est pour cela que sur un tableau déjà trié, le coût vaut Θ(n).",
  },
  {
    tiles: [
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t5", val: 5 },
      { id: "t6", val: 6 },
      { id: "t1", val: 1 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 4,
    pivotId: "t1",
    compareIdx: 3,
    explanation:
      "Tour j = 5 : pivot = 1. C'est le pire cas local : 1 est plus petit que tous les précédents, donc 6, 5, 4 et 2 se décalent tous d'une case.",
  },
  {
    tiles: [
      { id: "t1", val: 1 },
      { id: "t2", val: 2 },
      { id: "t4", val: 4 },
      { id: "t5", val: 5 },
      { id: "t6", val: 6 },
      { id: "t3", val: 3 },
    ],
    sortedEnd: 5,
    explanation:
      "1 arrive en tête. L'invariant tient toujours : A[1..5] = [1, 2, 4, 5, 6] est trié.",
  },
  {
    tiles: [
      { id: "t1", val: 1 },
      { id: "t2", val: 2 },
      { id: "t3", val: 3 },
      { id: "t4", val: 4 },
      { id: "t5", val: 5 },
      { id: "t6", val: 6 },
    ],
    sortedEnd: 6,
    explanation:
      "Terminaison (j = 6 inséré, sortie à j = 7) : A[1..6] est entièrement trié. L'invariant prouve que l'algorithme est correct.",
  },
];

export function AnimatedInsertionSort() {
  const player = useStepPlayer(INSERTION_STEPS.length, 2100);
  const current = INSERTION_STEPS[player.step]!;

  return (
    <AnimatedFrame
      title="Tri par insertion & invariant de boucle sur [5, 2, 4, 6, 1, 3]"
      step={player.step}
      total={INSERTION_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-xl flex-col items-center py-3">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-4 font-serif text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-primary bg-accent" />
            Préfixe trié (invariant)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] bg-primary" />
            Pivot A[j] en cours d'insertion
          </span>
        </div>

        <div className="flex items-end justify-center gap-2 sm:gap-3">
          {current.tiles.map((tile, idx) => {
            const isPivot = tile.id === current.pivotId;
            const isSorted = idx < current.sortedEnd;
            const isCompare = idx === current.compareIdx;

            return (
              <motion.div
                key={tile.id}
                layout
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="flex flex-col items-center"
              >
                <div className="mb-1 h-4 font-mono text-[11px] font-semibold text-primary">
                  {isPivot ? "pivot" : isCompare ? "cmp" : ""}
                </div>
                <motion.div
                  animate={{ y: isPivot ? -10 : 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className={`flex h-12 w-12 items-center justify-center rounded-[var(--radius)] border font-mono text-base font-semibold transition-colors sm:h-14 sm:w-14 ${
                    isPivot
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : isCompare
                        ? "border-primary bg-accent text-foreground ring-1 ring-primary"
                        : isSorted
                          ? "border-primary/70 bg-accent/80 text-foreground"
                          : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {tile.val}
                </motion.div>
                <div className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                  [{idx + 1}]
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Recherche dichotomique                                                  */
/* -------------------------------------------------------------------------- */

const BIN_ARRAY = [3, 7, 12, 18, 25, 31, 40, 52];

type BinStep = {
  L: number;
  R: number;
  m: number;
  found?: boolean;
  miss?: boolean;
  explanation: string;
};

const BIN_SCENARIOS: Record<"found" | "miss", { target: number; steps: BinStep[] }> = {
  found: {
    target: 31,
    steps: [
      {
        L: 0,
        R: 7,
        m: 3,
        explanation:
          "Étape 1 : L = 1, R = 8, milieu m = ⌊(1+8)/2⌋ = 4 (A[4] = 18). Comme 18 < 31, toute la moitié gauche A[1..4] est éliminée d'un seul coup !",
      },
      {
        L: 4,
        R: 7,
        m: 5,
        found: true,
        explanation:
          "Étape 2 : L = 5, R = 8, milieu m = ⌊(5+8)/2⌋ = 6 (A[6] = 31). Égalité exacte : on retourne 6 en seulement 2 comparaisons !",
      },
    ],
  },
  miss: {
    target: 20,
    steps: [
      {
        L: 0,
        R: 7,
        m: 3,
        explanation:
          "Étape 1 (chercher 20) : m = 4 (A[4] = 18 < 20). On élimine A[1..4] et on repart à droite : L = 5, R = 8.",
      },
      {
        L: 4,
        R: 7,
        m: 5,
        explanation:
          "Étape 2 : L = 5, R = 8, m = 6 (A[6] = 31 > 20). On élimine A[6..8] et on repart à gauche : L = 5, R = 5.",
      },
      {
        L: 4,
        R: 4,
        m: 4,
        explanation: "Étape 3 : L = 5, R = 5, m = 5 (A[5] = 25 > 20). On passe R = m − 1 = 4.",
      },
      {
        L: 4,
        R: 3,
        m: -1,
        miss: true,
        explanation:
          "Terminaison : L = 5 > R = 4. L'intervalle de recherche est vide, on retourne −1 en ⌊log₂ 8⌋ + 1 comparaisons.",
      },
    ],
  },
};

export function AnimatedBinarySearch() {
  const [mode, setMode] = useState<"found" | "miss">("found");
  const scenario = BIN_SCENARIOS[mode];
  const player = useStepPlayer(scenario.steps.length, 2300);
  const current = scenario.steps[player.step] ?? scenario.steps[0]!;

  const switchMode = (nextMode: "found" | "miss") => {
    player.setPlaying(false);
    player.setStep(0);
    setMode(nextMode);
  };

  return (
    <AnimatedFrame
      title={`Recherche dichotomique de x = ${scenario.target}`}
      step={player.step}
      total={scenario.steps.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
      extraControl={
        <div className="mr-1 inline-flex rounded-[var(--radius)] border border-border bg-background p-0.5 text-xs">
          <button
            type="button"
            onClick={() => switchMode("found")}
            className={`cursor-pointer rounded-[2px] px-2 py-1 transition-colors ${
              mode === "found" ? "bg-accent font-semibold text-primary" : "text-muted-foreground"
            }`}
          >
            x = 31 (trouvé)
          </button>
          <button
            type="button"
            onClick={() => switchMode("miss")}
            className={`cursor-pointer rounded-[2px] px-2 py-1 transition-colors ${
              mode === "miss" ? "bg-accent font-semibold text-primary" : "text-muted-foreground"
            }`}
          >
            x = 20 (absent)
          </button>
        </div>
      }
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center py-3">
        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
          {BIN_ARRAY.map((val, idx) => {
            const inRange = !current.miss && idx >= current.L && idx <= current.R;
            const isMid = idx === current.m;
            const isL = idx === current.L;
            const isR = idx === current.R;

            return (
              <div key={val} className="flex flex-col items-center">
                <div className="mb-1 flex h-5 items-center justify-center gap-0.5 font-mono text-[11px] font-semibold">
                  {isL && <span className="text-foreground">L</span>}
                  {isMid && <span className="text-primary">m</span>}
                  {isR && <span className="text-foreground">R</span>}
                </div>
                <motion.div
                  animate={{
                    opacity: inRange ? 1 : 0.28,
                    scale: isMid ? 1.08 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className={`flex h-11 w-11 items-center justify-center rounded-[var(--radius)] border font-mono text-sm font-semibold sm:h-12 sm:w-12 sm:text-base ${
                    isMid && current.found
                      ? "border-primary bg-primary text-primary-foreground"
                      : isMid
                        ? "border-primary bg-accent text-primary ring-1 ring-primary"
                        : inRange
                          ? "border-foreground bg-background text-foreground"
                          : "border-border bg-muted text-muted-foreground"
                  }`}
                >
                  {val}
                </motion.div>
                <div className="mt-1 font-mono text-[10px] text-muted-foreground">[{idx + 1}]</div>
              </div>
            );
          })}
        </div>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Tri par fusion (Diviser pour régner)                                    */
/* -------------------------------------------------------------------------- */

const MERGE_STEPS = [
  {
    phase: "Départ",
    rows: [[[70, 50, 30, 10, 20, 40, 60]]],
    highlightRow: 0,
    explanation:
      "Tableau initial de taille n = 7. Tant que p < r, on coupe au milieu q = ⌊(1+7)/2⌋ = 4.",
  },
  {
    phase: "Diviser (niveau 1)",
    rows: [
      [[70, 50, 30, 10, 20, 40, 60]],
      [
        [70, 50, 30, 10],
        [20, 40, 60],
      ],
    ],
    highlightRow: 1,
    explanation:
      "Diviser : 1 coupe en O(1) produit deux sous-tableaux de tailles 4 et 3 (≈ n/2 chacun).",
  },
  {
    phase: "Diviser (niveau 2)",
    rows: [
      [[70, 50, 30, 10, 20, 40, 60]],
      [
        [70, 50, 30, 10],
        [20, 40, 60],
      ],
      [[70, 50], [30, 10], [20, 40], [60]],
    ],
    highlightRow: 2,
    explanation:
      "On divise encore chaque moitié jusqu'aux singletons (cas de base de taille 1, trivialement triés).",
  },
  {
    phase: "Diviser → Singletons",
    rows: [
      [[70, 50, 30, 10, 20, 40, 60]],
      [
        [70, 50, 30, 10],
        [20, 40, 60],
      ],
      [[70, 50], [30, 10], [20, 40], [60]],
      [[70], [50], [30], [10], [20], [40], [60]],
    ],
    highlightRow: 3,
    explanation:
      "Bas de la récursion (profondeur log₂ n) : chaque bloc de taille 1 est déjà trié ! C'est maintenant qu'on remonte en fusionnant.",
  },
  {
    phase: "Combiner (paires)",
    rows: [
      [[70, 50, 30, 10, 20, 40, 60]],
      [
        [70, 50, 30, 10],
        [20, 40, 60],
      ],
      [[50, 70], [10, 30], [20, 40], [60]],
    ],
    highlightRow: 2,
    explanation:
      "Fusion niveau 1 : on compare les deux têtes ([70] vs [50] → [50, 70] ; [30] vs [10] → [10, 30] ; [20] vs [40] → [20, 40]).",
  },
  {
    phase: "Combiner (blocs de 4 & 3)",
    rows: [
      [[70, 50, 30, 10, 20, 40, 60]],
      [
        [10, 30, 50, 70],
        [20, 40, 60],
      ],
    ],
    highlightRow: 1,
    explanation:
      "Fusion niveau 2 : [50, 70] et [10, 30] sont déjà triés, donc Fusionner lit uniquement leurs deux têtes en Θ(n) pour produire [10, 30, 50, 70].",
  },
  {
    phase: "Combiner (racine triée)",
    rows: [[[10, 20, 30, 40, 50, 60, 70]]],
    highlightRow: 0,
    explanation:
      "Dernière fusion : 10 < 20 → 20 < 30 → 30 < 40 → 40 < 50 → 50 < 60 → 70. Chaque niveau coûte Θ(n) sur log₂ n niveaux ⇒ Θ(n log n).",
  },
];

export function AnimatedMergeSort() {
  const player = useStepPlayer(MERGE_STEPS.length, 2300);
  const current = MERGE_STEPS[player.step]!;

  return (
    <AnimatedFrame
      title="Diviser pour régner : Tri-Fusion sur [70, 50, 30, 10, 20, 40, 60]"
      step={player.step}
      total={MERGE_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 py-2">
        <div className="font-serif text-xs font-semibold uppercase tracking-wider text-primary">
          {current.phase}
        </div>
        <AnimatePresence mode="popLayout">
          {current.rows.map((groups, rIdx) => {
            const isActiveRow = rIdx === current.highlightRow;
            return (
              <motion.div
                key={`row-${rIdx}`}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: isActiveRow ? 1 : 0.45, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex flex-wrap items-center justify-center gap-3"
              >
                {groups.map((grp, gIdx) => (
                  <motion.div
                    key={`grp-${rIdx}-${gIdx}`}
                    layout
                    className={`flex items-center gap-1 rounded-[var(--radius)] border px-2 py-1 font-mono text-sm font-semibold ${
                      isActiveRow
                        ? "border-primary bg-accent text-foreground shadow-2xs"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {grp.map((v, vIdx) => (
                      <span
                        key={`${v}-${vIdx}`}
                        className="inline-flex h-7 min-w-7 items-center justify-center rounded-[2px] bg-background/80 px-1"
                      >
                        {v}
                      </span>
                    ))}
                  </motion.div>
                ))}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Tas-max & Tri par tas (exercice complet synchronisé arbre + tableau)    */
/* -------------------------------------------------------------------------- */

type HeapStep = {
  arr: number[];
  heapSize: number;
  activeNodes: number[];
  swapNodes?: [number, number];
  phase: string;
  explanation: string;
};

const HEAP_STEPS: HeapStep[] = [
  {
    arr: [5, 13, 2, 25, 7, 17, 20, 8, 4],
    heapSize: 9,
    activeNodes: [],
    phase: "État initial",
    explanation:
      "Tableau initial de taille n = 9. Les feuilles (indices 5..9) sont déjà des tas triviaux. Construire-Tas part donc de i = ⌊9/2⌋ = 4.",
  },
  {
    arr: [5, 13, 2, 25, 7, 17, 20, 8, 4],
    heapSize: 9,
    activeNodes: [3, 7, 8],
    phase: "Construire-Tas · i = 4",
    explanation:
      "i = 4 : A[4] = 25 ≥ ses fils A[8] = 8 et A[9] = 4. La propriété de tas-max est déjà vraie, rien à échanger.",
  },
  {
    arr: [5, 13, 20, 25, 7, 17, 2, 8, 4],
    heapSize: 9,
    activeNodes: [2, 6],
    swapNodes: [2, 6],
    phase: "Construire-Tas · i = 3",
    explanation:
      "i = 3 : A[3] = 2 a pour fils 17 et 20. Le plus grand est 20 (indice 7), donc on échange 2 ↔ 20.",
  },
  {
    arr: [5, 25, 20, 13, 7, 17, 2, 8, 4],
    heapSize: 9,
    activeNodes: [1, 3],
    swapNodes: [1, 3],
    phase: "Construire-Tas · i = 2",
    explanation:
      "i = 2 : A[2] = 13 < A[4] = 25, donc 13 ↔ 25. En bas (indice 4), 13 ≥ 8 et 4 : Entasser s'arrête.",
  },
  {
    arr: [25, 13, 20, 8, 7, 17, 2, 5, 4],
    heapSize: 9,
    activeNodes: [0, 1, 3, 7],
    phase: "Construire-Tas · i = 1 (Tas-max prêt)",
    explanation:
      "i = 1 : la racine 5 descend en cascade (5 ↔ 25, puis 5 ↔ 13, puis 5 ↔ 8). Tout A[1..9] est maintenant un tas-max avec le maximum 25 en racine !",
  },
  {
    arr: [4, 13, 20, 8, 7, 17, 2, 5, 25],
    heapSize: 8,
    activeNodes: [0, 8],
    swapNodes: [0, 8],
    phase: "TriTas · Extraction i = 9 (étape 1/2)",
    explanation:
      "Extraction : on échange la racine A[1] = 25 avec la dernière feuille A[9] = 4. 25 est définitivement trié à droite, et la taille du tas passe à 8.",
  },
  {
    arr: [20, 13, 17, 8, 7, 4, 2, 5, 25],
    heapSize: 8,
    activeNodes: [0, 2, 5],
    phase: "TriTas · Entasser(A, 1, 8)",
    explanation:
      "On répare le tas : 4 descend (4 ↔ 20 puis 4 ↔ 17). A[1..8] redevient un tas-max avec 20 en racine, pendant que A[9] = [25] reste trié.",
  },
  {
    arr: [17, 13, 5, 8, 7, 4, 2, 20, 25],
    heapSize: 7,
    activeNodes: [0, 2, 6],
    phase: "TriTas · i = 8 (20 fixé, Entasser)",
    explanation:
      "Même principe pour i = 8 : 20 ↔ 5 place 20 à sa position finale, puis Entasser(A, 1, 7) remonte 17 en racine. Chaque extraction coûte O(log n) ⇒ Θ(n log n) au total.",
  },
];

const HEAP_COORDS = [
  { x: 220, y: 26 },
  { x: 120, y: 74 },
  { x: 320, y: 74 },
  { x: 70, y: 126 },
  { x: 170, y: 126 },
  { x: 270, y: 126 },
  { x: 370, y: 126 },
  { x: 42, y: 174 },
  { x: 98, y: 174 },
];

const HEAP_EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
  [3, 7],
  [3, 8],
];

export function AnimatedHeapSort() {
  const player = useStepPlayer(HEAP_STEPS.length, 2600);
  const current = HEAP_STEPS[player.step]!;

  return (
    <AnimatedFrame
      title="Construire-Tas & TriTas synchronisés sur ⟨5, 13, 2, 25, 7, 17, 20, 8, 4⟩"
      step={player.step}
      total={HEAP_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-1">
        <div className="font-serif text-xs font-semibold uppercase tracking-wider text-primary">
          {current.phase}
        </div>

        <svg
          viewBox="0 0 440 202"
          className="h-auto w-full max-w-[480px]"
          role="img"
          aria-label="Arbre binaire du tas"
        >
          {HEAP_EDGES.map(([pIdx, cIdx]) => {
            if (cIdx >= current.heapSize) return null;
            const p = HEAP_COORDS[pIdx]!;
            const c = HEAP_COORDS[cIdx]!;
            const isSwapEdge =
              current.swapNodes &&
              ((current.swapNodes[0] === pIdx && current.swapNodes[1] === cIdx) ||
                (current.swapNodes[1] === pIdx && current.swapNodes[0] === cIdx));
            return (
              <line
                key={`${pIdx}-${cIdx}`}
                x1={p.x}
                y1={p.y}
                x2={c.x}
                y2={c.y}
                stroke={isSwapEdge ? "var(--primary)" : "var(--border)"}
                strokeWidth={isSwapEdge ? 2.2 : 1.4}
              />
            );
          })}

          {current.arr.map((val, idx) => {
            const c = HEAP_COORDS[idx]!;
            const isOutOfHeap = idx >= current.heapSize;
            const isActive = current.activeNodes.includes(idx);
            return (
              <motion.g
                key={idx}
                animate={{ opacity: isOutOfHeap ? 0.25 : 1, scale: isActive ? 1.12 : 1 }}
                transition={{ duration: 0.25 }}
                style={{ originX: `${c.x}px`, originY: `${c.y}px` }}
              >
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="16"
                  fill={
                    isActive ? "var(--primary)" : isOutOfHeap ? "var(--muted)" : "var(--background)"
                  }
                  stroke={isActive ? "var(--primary)" : "var(--foreground)"}
                  strokeWidth="1.5"
                />
                <text
                  x={c.x}
                  y={c.y + 4.5}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="12"
                  fontWeight="600"
                  fill={isActive ? "var(--primary-foreground)" : "var(--foreground)"}
                >
                  {val}
                </text>
                <text
                  x={c.x}
                  y={c.y - 20}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fill="var(--muted-foreground)"
                >
                  {idx + 1}
                </text>
              </motion.g>
            );
          })}
        </svg>

        {/* Synchronized 1D array */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {current.arr.map((val, idx) => {
            const isSortedTail = idx >= current.heapSize;
            const isActive = current.activeNodes.includes(idx);
            return (
              <div key={idx} className="flex flex-col items-center">
                <motion.div
                  layout
                  className={`flex h-9 w-9 items-center justify-center rounded-[var(--radius)] border font-mono text-xs font-semibold sm:h-10 sm:w-10 sm:text-sm ${
                    isSortedTail
                      ? "border-primary/60 bg-accent text-primary"
                      : isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground"
                  }`}
                >
                  {val}
                </motion.div>
                <span className="mt-1 font-mono text-[10px] text-muted-foreground">
                  {isSortedTail ? "trié" : idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Partition du Tri Rapide                                                 */
/* -------------------------------------------------------------------------- */

const QS_STEPS: Array<{
  tiles: Tile[];
  iEnd: number;
  jIdx: number;
  pivotDone?: boolean;
  explanation: string;
}> = [
  {
    tiles: [
      { id: "q2", val: 2 },
      { id: "q8", val: 8 },
      { id: "q7", val: 7 },
      { id: "q1", val: 1 },
      { id: "q3", val: 3 },
      { id: "q5", val: 5 },
      { id: "q6", val: 6 },
      { id: "q4", val: 4 },
    ],
    iEnd: -1,
    jIdx: 0,
    explanation:
      "Départ : pivot x = A[8] = 4. i = 0 (zone ≤ 4 encore vide), j = 1 teste 2 ≤ 4 → on avance i et 2 reste à gauche.",
  },
  {
    tiles: [
      { id: "q2", val: 2 },
      { id: "q8", val: 8 },
      { id: "q7", val: 7 },
      { id: "q1", val: 1 },
      { id: "q3", val: 3 },
      { id: "q5", val: 5 },
      { id: "q6", val: 6 },
      { id: "q4", val: 4 },
    ],
    iEnd: 0,
    jIdx: 2,
    explanation:
      "j = 2 (8 > 4) puis j = 3 (7 > 4) : i ne bouge pas ! Les éléments > 4 s'accumulent entre i+1 et j.",
  },
  {
    tiles: [
      { id: "q2", val: 2 },
      { id: "q1", val: 1 },
      { id: "q7", val: 7 },
      { id: "q8", val: 8 },
      { id: "q3", val: 3 },
      { id: "q5", val: 5 },
      { id: "q6", val: 6 },
      { id: "q4", val: 4 },
    ],
    iEnd: 1,
    jIdx: 3,
    explanation:
      "j = 4 (1 ≤ 4) : on avance i à 2 et on échange A[2] = 8 avec A[4] = 1. La frontière ≤ 4 avance !",
  },
  {
    tiles: [
      { id: "q2", val: 2 },
      { id: "q1", val: 1 },
      { id: "q3", val: 3 },
      { id: "q8", val: 8 },
      { id: "q7", val: 7 },
      { id: "q5", val: 5 },
      { id: "q6", val: 6 },
      { id: "q4", val: 4 },
    ],
    iEnd: 2,
    jIdx: 4,
    explanation:
      "j = 5 (3 ≤ 4) : on avance i à 3 et on échange 7 ↔ 3. Puis j = 6 (5 > 4) et j = 7 (6 > 4) restent à droite.",
  },
  {
    tiles: [
      { id: "q2", val: 2 },
      { id: "q1", val: 1 },
      { id: "q3", val: 3 },
      { id: "q4", val: 4 },
      { id: "q7", val: 7 },
      { id: "q5", val: 5 },
      { id: "q6", val: 6 },
      { id: "q8", val: 8 },
    ],
    iEnd: 2,
    jIdx: 7,
    pivotDone: true,
    explanation:
      "Fin de boucle : on échange A[i+1] = 8 avec le pivot A[8] = 4. Tout à gauche est ≤ 4, tout à droite est > 4 : 4 est à sa position définitive en Θ(n) !",
  },
];

export function AnimatedQuicksortPartition() {
  const player = useStepPlayer(QS_STEPS.length, 2300);
  const current = QS_STEPS[player.step]!;

  return (
    <AnimatedFrame
      title="Partition(A, 1, 8) avec pivot = 4"
      step={player.step}
      total={QS_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center py-3">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-4 font-serif text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-primary bg-accent" />
            Zone ≤ pivot
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] bg-primary" />
            Pivot (x = 4)
          </span>
        </div>

        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
          {current.tiles.map((tile, idx) => {
            const isPivot = tile.id === "q4";
            const isLeZone = idx <= current.iEnd;
            const isJ = !current.pivotDone && idx === current.jIdx;

            return (
              <motion.div
                key={tile.id}
                layout
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="flex flex-col items-center"
              >
                <div className="mb-1 h-4 font-mono text-[11px] font-semibold text-primary">
                  {isPivot ? "pivot" : isJ ? "j" : idx === current.iEnd ? "i" : ""}
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[var(--radius)] border font-mono text-sm font-semibold sm:h-12 sm:w-12 sm:text-base ${
                    isPivot
                      ? "border-primary bg-primary text-primary-foreground"
                      : isLeZone
                        ? "border-primary bg-accent text-foreground"
                        : isJ
                          ? "border-foreground bg-card text-foreground ring-1 ring-foreground"
                          : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {tile.val}
                </div>
                <div className="mt-1 font-mono text-[10px] text-muted-foreground">[{idx + 1}]</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. PLSC (remplissage + backtracking)                                       */
/* -------------------------------------------------------------------------- */

// Mini example X = ABC, Y = BCB -> 4x4 table (0..3 x 0..3)
const PLSC_X = ["A", "B", "C"];
const PLSC_Y = ["B", "C", "B"];
const PLSC_GRID: Array<Array<{ val: number; dir: "" | "↖" | "↑" | "←" }>> = [
  [
    { val: 0, dir: "" },
    { val: 0, dir: "" },
    { val: 0, dir: "" },
    { val: 0, dir: "" },
  ],
  [
    { val: 0, dir: "" },
    { val: 0, dir: "↑" },
    { val: 0, dir: "↑" },
    { val: 0, dir: "↑" },
  ],
  [
    { val: 0, dir: "" },
    { val: 1, dir: "↖" },
    { val: 1, dir: "←" },
    { val: 1, dir: "↖" },
  ],
  [
    { val: 0, dir: "" },
    { val: 1, dir: "↑" },
    { val: 2, dir: "↖" },
    { val: 2, dir: "←" },
  ],
];

const PLSC_ANIM_STEPS: Array<{
  revealedRow: number;
  focus?: [number, number];
  deps?: Array<[number, number]>;
  backtrack?: Array<[number, number]>;
  explanation: string;
}> = [
  {
    revealedRow: 0,
    explanation:
      "Initialisation : la ligne 0 et la colonne 0 valent toutes 0 (PLSC avec une chaîne vide = 0).",
  },
  {
    revealedRow: 1,
    focus: [1, 3],
    deps: [
      [0, 3],
      [1, 2],
    ],
    explanation:
      "Ligne i = 1 (A) : aucune lettre de Y = BCB n'égale A. Chaque case prend max(↑, ←) = 0.",
  },
  {
    revealedRow: 2,
    focus: [2, 1],
    deps: [[1, 0]],
    explanation:
      "Ligne i = 2 (B), colonne j = 1 (B) : égalité x₂ = y₁ = B ! On prend la diagonale c[1,0] + 1 = 1 avec flèche ↖. (En j = 2 on copie ← ; en j = 3 encore B=B ⇒ 1 ↖).",
  },
  {
    revealedRow: 3,
    focus: [3, 2],
    deps: [[2, 1]],
    explanation:
      "Ligne i = 3 (C), colonne j = 2 (C) : égalité x₃ = y₂ = C ! On prend la diagonale c[2,1] + 1 = 2 (↖). En (3,3) B≠C, on prend max(↑1, ←2) = 2 ←.",
  },
  {
    revealedRow: 3,
    backtrack: [
      [3, 3],
      [3, 2],
      [2, 1],
    ],
    explanation:
      "Backtracking depuis (3,3) : ← vers (3,2) → ↖ collecte [C] → arrive en (2,1) → ↖ collecte [B]. En lisant à l'endroit, la PLSC est BC (longueur 2) !",
  },
];

export function AnimatedPlsc() {
  const player = useStepPlayer(PLSC_ANIM_STEPS.length, 2400);
  const current = PLSC_ANIM_STEPS[player.step]!;

  const isPairIn = (list: Array<[number, number]> | undefined, r: number, c: number) =>
    Boolean(list?.some(([rr, cc]) => rr === r && cc === c));

  return (
    <AnimatedFrame
      title="Programmation dynamique PLSC sur X = ⟨A, B, C⟩ et Y = ⟨B, C, B⟩"
      step={player.step}
      total={PLSC_ANIM_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-md flex-col items-center py-2">
        <table className="mono !mb-0 w-full max-w-[340px]">
          <thead>
            <tr>
              <th>i \ j</th>
              <th>0</th>
              {PLSC_Y.map((ch, idx) => (
                <th key={idx}>
                  {idx + 1} ({ch})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLSC_GRID.map((row, r) => (
              <tr key={r}>
                <th>{r === 0 ? "0" : `${r} (${PLSC_X[r - 1]})`}</th>
                {row.map((cell, c) => {
                  const visible = r <= current.revealedRow || c === 0;
                  const isFocus = current.focus?.[0] === r && current.focus?.[1] === c;
                  const isDep = isPairIn(current.deps, r, c);
                  const isBt = isPairIn(current.backtrack, r, c);
                  const isMatch = isBt && cell.dir === "↖";

                  return (
                    <motion.td
                      key={c}
                      animate={{ opacity: visible ? 1 : 0.18 }}
                      transition={{ duration: 0.25 }}
                      className={
                        isMatch || isFocus ? "plsc-match" : isBt || isDep ? "plsc-path" : undefined
                      }
                    >
                      {visible ? `${cell.val}${cell.dir ? ` ${cell.dir}` : ""}` : "·"}
                    </motion.td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnimatedFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Algorithme glouton de Huffman                                           */
/* -------------------------------------------------------------------------- */

type HNode = { id: string; label: string; freq: number };

const HUFFMAN_STEPS: Array<{
  queue: HNode[];
  mergedIds?: [string, string];
  newNode?: string;
  explanation: string;
}> = [
  {
    queue: [
      { id: "f", label: "f", freq: 5 },
      { id: "e", label: "e", freq: 9 },
      { id: "c", label: "c", freq: 12 },
      { id: "b", label: "b", freq: 13 },
      { id: "d", label: "d", freq: 16 },
      { id: "a", label: "a", freq: 45 },
    ],
    mergedIds: ["f", "e"],
    explanation:
      "File triée par fréquence croissante. Règle gloutonne : à chaque tour, on extrait les DEUX plus petites fréquences — ici f(5) et e(9).",
  },
  {
    queue: [
      { id: "c", label: "c", freq: 12 },
      { id: "b", label: "b", freq: 13 },
      { id: "z1", label: "z₁(f+e)", freq: 14 },
      { id: "d", label: "d", freq: 16 },
      { id: "a", label: "a", freq: 45 },
    ],
    mergedIds: ["c", "b"],
    newNode: "z1",
    explanation:
      "On crée z₁ = 5 + 9 = 14 et on le réinsère dans le tas-min. Prochains deux plus petits : c(12) et b(13).",
  },
  {
    queue: [
      { id: "z1", label: "z₁(14)", freq: 14 },
      { id: "d", label: "d", freq: 16 },
      { id: "z2", label: "z₂(c+b)", freq: 25 },
      { id: "a", label: "a", freq: 45 },
    ],
    mergedIds: ["z1", "d"],
    newNode: "z2",
    explanation:
      "z₂ = 12 + 13 = 25 se place après d(16). Maintenant les deux plus petits sont z₁(14) et d(16).",
  },
  {
    queue: [
      { id: "z2", label: "z₂(25)", freq: 25 },
      { id: "z3", label: "z₃(z₁+d)", freq: 30 },
      { id: "a", label: "a", freq: 45 },
    ],
    mergedIds: ["z2", "z3"],
    newNode: "z3",
    explanation:
      "z₃ = 14 + 16 = 30. Il ne reste que 3 sous-arbres : on fusionne les deux plus petits z₂(25) et z₃(30).",
  },
  {
    queue: [
      { id: "a", label: "a", freq: 45 },
      { id: "z4", label: "z₄(z₂+z₃)", freq: 55 },
    ],
    mergedIds: ["a", "z4"],
    newNode: "z4",
    explanation:
      "z₄ = 25 + 30 = 55 > a(45) ! Grâce à ce tri, a reste juste sous la racine (code court « 0 »), tandis que f et e sont au fond (4 bits).",
  },
  {
    queue: [{ id: "root", label: "Racine", freq: 100 }],
    newNode: "root",
    explanation:
      "Fusion finale a(45) + z₄(55) = 100. Codes sans préfixe : a=0, c=100, b=101, d=111, f=1100, e=1101 (224 kbits au lieu de 300).",
  },
];

export function AnimatedHuffman() {
  const player = useStepPlayer(HUFFMAN_STEPS.length, 2300);
  const current = HUFFMAN_STEPS[player.step]!;

  return (
    <AnimatedFrame
      title="File de priorité de Huffman (extraire les 2 minimums à chaque pas)"
      step={player.step}
      total={HUFFMAN_STEPS.length}
      playing={player.playing}
      onPrev={player.prev}
      onNext={player.next}
      onTogglePlay={player.togglePlay}
      onReset={player.reset}
      explanation={current.explanation}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-2">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <AnimatePresence mode="popLayout">
            {current.queue.map((node) => {
              const isPick =
                current.mergedIds?.[0] === node.id || current.mergedIds?.[1] === node.id;
              const isNew = current.newNode === node.id;
              return (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className={`flex flex-col items-center rounded-[var(--radius)] border px-3.5 py-2 font-mono ${
                    isPick
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : isNew
                        ? "border-primary bg-accent text-foreground ring-1 ring-primary"
                        : "border-border bg-background text-foreground"
                  }`}
                >
                  <span className="text-xs font-semibold">{node.label}</span>
                  <span
                    className={`mt-0.5 text-sm font-semibold ${
                      isPick ? "text-primary-foreground" : "text-primary"
                    }`}
                  >
                    {node.freq}
                  </span>
                  {isPick && (
                    <span className="mt-1 font-serif text-[10px] uppercase tracking-wider">
                      extraire
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </AnimatedFrame>
  );
}
