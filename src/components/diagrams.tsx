import type { ReactNode } from "react";

export function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="my-6 rounded-[var(--radius)] border border-border bg-card/60 px-4 py-4 sm:px-6">
      <div className="overflow-x-auto">{children}</div>
      <figcaption className="mt-3 text-center font-serif text-sm italic text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

const F_MONO = "var(--font-mono)";
const F_SERIF = "var(--font-serif)";

export function InvariantDiagram() {
  const steps = [
    { label: "Init (j = 2)", sorted: [5], rest: [2, 4, 1], note: "A[1..1] trié" },
    { label: "j = 3", sorted: [2, 5], rest: [4, 1], note: "2 inséré" },
    { label: "j = 4", sorted: [2, 4, 5], rest: [1], note: "4 inséré" },
    { label: "Fin (j = 5)", sorted: [1, 2, 4, 5], rest: [], note: "A[1..n] trié" },
  ];

  return (
    <Figure caption="Principe visuel de l'invariant : le préfixe trié s'agrandit à chaque tour jusqu'à couvrir tout le tableau.">
      <svg
        viewBox="0 0 560 170"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Schéma d'invariant de boucle"
      >
        {/* Partition strip */}
        <rect
          x="20"
          y="14"
          width="230"
          height="32"
          rx="3"
          fill="var(--accent)"
          stroke="var(--primary)"
          strokeWidth="1.5"
        />
        <text
          x="135"
          y="34"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="12"
          fontWeight="600"
          fill="var(--primary)"
        >
          A[1 .. j−1] : déjà trié (invariant)
        </text>

        <rect
          x="256"
          y="14"
          width="54"
          height="32"
          rx="3"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <text
          x="283"
          y="34"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="12"
          fontWeight="600"
          fill="var(--foreground)"
        >
          A[j]
        </text>

        <rect
          x="316"
          y="14"
          width="224"
          height="32"
          rx="3"
          fill="var(--muted)"
          stroke="var(--border)"
          strokeWidth="1.2"
        />
        <text
          x="428"
          y="34"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="12"
          fill="var(--muted-foreground)"
        >
          A[j+1 .. n] : pas encore traité
        </text>

        {/* Concrete trace on [5, 2, 4, 1] */}
        {steps.map((s, rowIdx) => {
          const y = 66 + rowIdx * 25;
          const all = [...s.sorted, ...s.rest];
          return (
            <g key={s.label}>
              <text
                x="20"
                y={y + 15}
                fontFamily={F_SERIF}
                fontSize="11.5"
                fontWeight="600"
                fill="var(--foreground)"
              >
                {s.label}
              </text>
              {all.map((val, idx) => {
                const isSorted = idx < s.sorted.length;
                const x = 140 + idx * 42;
                return (
                  <g key={`${rowIdx}-${idx}`}>
                    <rect
                      x={x}
                      y={y}
                      width="36"
                      height="20"
                      rx="2"
                      fill={isSorted ? "var(--accent)" : "var(--background)"}
                      stroke={isSorted ? "var(--primary)" : "var(--border)"}
                      strokeWidth="1.1"
                    />
                    <text
                      x={x + 18}
                      y={y + 14}
                      textAnchor="middle"
                      fontFamily={F_MONO}
                      fontSize="11.5"
                      fontWeight={isSorted ? "600" : "400"}
                      fill={isSorted ? "var(--primary)" : "var(--muted-foreground)"}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <text
                x="325"
                y={y + 14}
                fontFamily={F_SERIF}
                fontSize="11.5"
                fill="var(--muted-foreground)"
              >
                → {s.note}
              </text>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}

export function AsymptoticDiagram() {
  return (
    <Figure caption="Sens géométrique des notations O, Ω et Θ : seule compte la position des courbes après un seuil n₀.">
      <svg
        viewBox="0 0 580 175"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Courbes O, Omega et Theta"
      >
        {/* Panel 1: O(g) */}
        <g transform="translate(10, 10)">
          <line x1="16" y1="125" x2="170" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line x1="16" y1="15" x2="16" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line
            x1="68"
            y1="22"
            x2="68"
            y2="125"
            stroke="var(--muted-foreground)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x="68"
            y="139"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontStyle="italic"
            fontSize="11"
            fill="var(--muted-foreground)"
          >
            n₀
          </text>
          {/* c*g(n) upper bound */}
          <path
            d="M 22 105 Q 68 85, 162 24"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          {/* f(n) stays below after n0 */}
          <path
            d="M 22 72 Q 52 104, 88 86 T 162 56"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <text
            x="148"
            y="20"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="11"
            fill="var(--foreground)"
          >
            c·g(n)
          </text>
          <text
            x="162"
            y="72"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="11"
            fontWeight="600"
            fill="var(--primary)"
          >
            f(n)
          </text>
          <text
            x="93"
            y="158"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontSize="12"
            fontWeight="600"
            fill="var(--foreground)"
          >
            f = O(g) : f ≤ c·g
          </text>
        </g>

        {/* Panel 2: Omega(g) */}
        <g transform="translate(200, 10)">
          <line x1="16" y1="125" x2="170" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line x1="16" y1="15" x2="16" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line
            x1="68"
            y1="22"
            x2="68"
            y2="125"
            stroke="var(--muted-foreground)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x="68"
            y="139"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontStyle="italic"
            fontSize="11"
            fill="var(--muted-foreground)"
          >
            n₀
          </text>
          {/* f(n) stays above after n0 */}
          <path d="M 22 110 Q 65 72, 162 24" fill="none" stroke="var(--primary)" strokeWidth="2" />
          {/* c*g(n) lower bound */}
          <path
            d="M 22 86 Q 75 96, 162 66"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <text
            x="155"
            y="20"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="11"
            fontWeight="600"
            fill="var(--primary)"
          >
            f(n)
          </text>
          <text
            x="162"
            y="81"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="11"
            fill="var(--foreground)"
          >
            c·g(n)
          </text>
          <text
            x="93"
            y="158"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontSize="12"
            fontWeight="600"
            fill="var(--foreground)"
          >
            f = Ω(g) : f ≥ c·g
          </text>
        </g>

        {/* Panel 3: Theta(g) */}
        <g transform="translate(390, 10)">
          <line x1="16" y1="125" x2="170" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line x1="16" y1="15" x2="16" y2="125" stroke="var(--border)" strokeWidth="1.2" />
          <line
            x1="68"
            y1="22"
            x2="68"
            y2="125"
            stroke="var(--muted-foreground)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x="68"
            y="139"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontStyle="italic"
            fontSize="11"
            fill="var(--muted-foreground)"
          >
            n₀
          </text>
          <path
            d="M 22 102 Q 75 68, 162 22"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <path
            d="M 22 90 Q 75 94, 106 72 T 162 46"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <path
            d="M 22 114 Q 82 100, 162 68"
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x="150"
            y="19"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="10.5"
            fill="var(--foreground)"
          >
            c₂·g(n)
          </text>
          <text
            x="164"
            y="42"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="11"
            fontWeight="600"
            fill="var(--primary)"
          >
            f(n)
          </text>
          <text
            x="164"
            y="81"
            textAnchor="end"
            fontFamily={F_SERIF}
            fontSize="10.5"
            fill="var(--foreground)"
          >
            c₁·g(n)
          </text>
          <text
            x="93"
            y="158"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontSize="12"
            fontWeight="600"
            fill="var(--foreground)"
          >
            f = Θ(g) : encadrée
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function MasterTreeDiagram() {
  return (
    <Figure caption="Arbre de récurrence de T(n) = 2T(n/2) + n : chaque niveau coûte n, sur log₂(n) + 1 niveaux → Θ(n log n).">
      <svg
        viewBox="0 0 560 205"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Arbre de récurrence du théorème maître"
      >
        {/* Edges level 0 -> 1 */}
        <line x1="205" y1="30" x2="120" y2="68" stroke="var(--border)" strokeWidth="1.3" />
        <line x1="205" y1="30" x2="290" y2="68" stroke="var(--border)" strokeWidth="1.3" />
        {/* Edges level 1 -> 2 */}
        <line x1="120" y1="84" x2="72" y2="118" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="120" y1="84" x2="168" y2="118" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="290" y1="84" x2="242" y2="118" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="290" y1="84" x2="338" y2="118" stroke="var(--border)" strokeWidth="1.2" />

        {/* Level 0 */}
        <rect
          x="184"
          y="10"
          width="42"
          height="22"
          rx="3"
          fill="var(--accent)"
          stroke="var(--primary)"
          strokeWidth="1.3"
        />
        <text
          x="205"
          y="25"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="12"
          fontWeight="600"
          fill="var(--primary)"
        >
          n
        </text>
        <text x="415" y="25" fontFamily={F_MONO} fontSize="12" fill="var(--foreground)">
          → coût : n
        </text>

        {/* Level 1 */}
        {[120, 290].map((cx) => (
          <g key={cx}>
            <rect
              x={cx - 22}
              y="64"
              width="44"
              height="22"
              rx="3"
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth="1.2"
            />
            <text
              x={cx}
              y="79"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11.5"
              fill="var(--foreground)"
            >
              n/2
            </text>
          </g>
        ))}
        <text x="415" y="79" fontFamily={F_MONO} fontSize="12" fill="var(--foreground)">
          → coût : n/2 + n/2 = n
        </text>

        {/* Level 2 */}
        {[72, 168, 242, 338].map((cx) => (
          <g key={cx}>
            <rect
              x={cx - 20}
              y="114"
              width="40"
              height="22"
              rx="3"
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth="1.2"
            />
            <text
              x={cx}
              y="129"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fill="var(--foreground)"
            >
              n/4
            </text>
          </g>
        ))}
        <text x="415" y="129" fontFamily={F_MONO} fontSize="12" fill="var(--foreground)">
          → coût : 4 × n/4 = n
        </text>

        {/* Dots */}
        <text
          x="205"
          y="156"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="14"
          fill="var(--muted-foreground)"
        >
          ⋮ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ⋮ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ⋮
        </text>
        <text
          x="415"
          y="154"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontStyle="italic"
          fill="var(--muted-foreground)"
        >
          (hauteur = log₂ n)
        </text>

        {/* Leaves */}
        {[46, 86, 126, 166, 244, 284, 324, 364].map((cx) => (
          <g key={cx}>
            <rect
              x={cx - 11}
              y="168"
              width="22"
              height="19"
              rx="2"
              fill="var(--muted)"
              stroke="var(--border)"
              strokeWidth="1"
            />
            <text
              x={cx}
              y="181"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="10.5"
              fill="var(--muted-foreground)"
            >
              1
            </text>
          </g>
        ))}
        <text
          x="205"
          y="182"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          …
        </text>
        <text
          x="415"
          y="182"
          fontFamily={F_MONO}
          fontSize="12"
          fontWeight="600"
          fill="var(--primary)"
        >
          Total = Θ(n log n)
        </text>
      </svg>
    </Figure>
  );
}

export function FibonacciDiagram() {
  const vals = [0, 1, 1, 2, 3, 5];
  return (
    <Figure caption="En haut : fib1(5) recalcule les mêmes sous-arbres (en rouge). En bas : fib2(5) remplit un tableau de gauche à droite en Θ(n).">
      <svg
        viewBox="0 0 560 245"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Arbre d'appels de fib1 vs tableau itératif fib2"
      >
        {/* Call tree edges */}
        <line x1="255" y1="24" x2="155" y2="62" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="255" y1="24" x2="385" y2="62" stroke="var(--border)" strokeWidth="1.2" />

        <line x1="155" y1="74" x2="95" y2="112" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="155" y1="74" x2="215" y2="112" stroke="var(--border)" strokeWidth="1.2" />

        <line x1="385" y1="74" x2="335" y2="112" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="385" y1="74" x2="435" y2="112" stroke="var(--border)" strokeWidth="1.2" />

        <line x1="95" y1="124" x2="58" y2="156" stroke="var(--border)" strokeWidth="1.1" />
        <line x1="95" y1="124" x2="132" y2="156" stroke="var(--border)" strokeWidth="1.1" />
        <line x1="215" y1="124" x2="188" y2="156" stroke="var(--border)" strokeWidth="1.1" />
        <line x1="215" y1="124" x2="242" y2="156" stroke="var(--border)" strokeWidth="1.1" />
        <line x1="335" y1="124" x2="308" y2="156" stroke="var(--border)" strokeWidth="1.1" />
        <line x1="335" y1="124" x2="362" y2="156" stroke="var(--border)" strokeWidth="1.1" />

        {/* Nodes */}
        <g>
          <rect
            x="231"
            y="8"
            width="48"
            height="22"
            rx="3"
            fill="var(--background)"
            stroke="var(--foreground)"
            strokeWidth="1.3"
          />
          <text
            x="255"
            y="23"
            textAnchor="middle"
            fontFamily={F_MONO}
            fontSize="11.5"
            fontWeight="600"
            fill="var(--foreground)"
          >
            f(5)
          </text>
        </g>
        <g>
          <rect
            x="131"
            y="56"
            width="48"
            height="22"
            rx="3"
            fill="var(--background)"
            stroke="var(--foreground)"
            strokeWidth="1.2"
          />
          <text
            x="155"
            y="71"
            textAnchor="middle"
            fontFamily={F_MONO}
            fontSize="11"
            fill="var(--foreground)"
          >
            f(4)
          </text>
        </g>
        {/* Repeated f(3) */}
        {[385, 95].map((cx) => (
          <g key={`f3-${cx}`}>
            <rect
              x={cx - 24}
              y={cx === 385 ? 56 : 106}
              width="48"
              height="22"
              rx="3"
              fill="var(--accent)"
              stroke="var(--primary)"
              strokeWidth="1.4"
            />
            <text
              x={cx}
              y={(cx === 385 ? 56 : 106) + 15}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fontWeight="600"
              fill="var(--primary)"
            >
              f(3)
            </text>
          </g>
        ))}
        {/* Repeated f(2) */}
        {[215, 335, 58].map((cx) => {
          const y = cx === 58 ? 148 : 106;
          return (
            <g key={`f2-${cx}`}>
              <rect
                x={cx - 22}
                y={y}
                width="44"
                height="20"
                rx="3"
                fill="var(--accent)"
                stroke="var(--primary)"
                strokeWidth="1.2"
              />
              <text
                x={cx}
                y={y + 14}
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="10.5"
                fontWeight="600"
                fill="var(--primary)"
              >
                f(2)
              </text>
            </g>
          );
        })}
        {/* Leaf calls f(1), f(0) */}
        {[
          { x: 435, y: 106, t: "f(1)" },
          { x: 132, y: 148, t: "f(1)" },
          { x: 188, y: 148, t: "f(1)" },
          { x: 242, y: 148, t: "f(0)" },
          { x: 308, y: 148, t: "f(1)" },
          { x: 362, y: 148, t: "f(0)" },
        ].map((n, idx) => (
          <g key={idx}>
            <rect
              x={n.x - 19}
              y={n.y}
              width="38"
              height="20"
              rx="2"
              fill="var(--muted)"
              stroke="var(--border)"
              strokeWidth="1"
            />
            <text
              x={n.x}
              y={n.y + 14}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="10"
              fill="var(--muted-foreground)"
            >
              {n.t}
            </text>
          </g>
        ))}

        {/* Divider */}
        <line x1="20" y1="184" x2="540" y2="184" stroke="var(--border)" strokeDasharray="3 3" />

        {/* fib2 array */}
        <text
          x="20"
          y="216"
          fontFamily={F_SERIF}
          fontSize="12"
          fontWeight="600"
          fill="var(--foreground)"
        >
          fib2(5) :
        </text>
        {vals.map((v, idx) => {
          const x = 92 + idx * 54;
          return (
            <g key={idx}>
              <rect
                x={x}
                y="198"
                width="44"
                height="26"
                rx="3"
                fill={idx === 5 ? "var(--accent)" : "var(--background)"}
                stroke={idx === 5 ? "var(--primary)" : "var(--foreground)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 22}
                y="216"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="12"
                fontWeight="600"
                fill={idx === 5 ? "var(--primary)" : "var(--foreground)"}
              >
                {v}
              </text>
              <text
                x={x + 22}
                y="237"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="9.5"
                fill="var(--muted-foreground)"
              >
                F[{idx}]
              </text>
            </g>
          );
        })}
        {/* Addition arc from F[3], F[4] -> F[5] */}
        <path
          d="M 276 196 Q 318 182, 376 196"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.4"
        />
        <path
          d="M 330 196 Q 354 186, 376 196"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.4"
        />
        <text x="425" y="215" fontFamily={F_SERIF} fontSize="11.5" fill="var(--primary)">
          F[i] = F[i−1] + F[i−2]
        </text>
      </svg>
    </Figure>
  );
}

export function InsertionVsSelectionDiagram() {
  return (
    <Figure caption="Comparaison sur un tour de boucle : l'insertion décale le préfixe trié (s'arrête dès que A[i] ≤ pivot), la sélection scanne toujours la suite.">
      <svg
        viewBox="0 0 560 155"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Tri par insertion versus tri par sélection"
      >
        {/* Left: Insertion */}
        <text
          x="20"
          y="22"
          fontFamily={F_SERIF}
          fontSize="12.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Tri par insertion (j = 4, pivot = 1)
        </text>
        {[2, 4, 5].map((v, i) => (
          <g key={i}>
            <rect
              x={24 + i * 44}
              y="62"
              width="38"
              height="26"
              rx="3"
              fill="var(--accent)"
              stroke="var(--primary)"
              strokeWidth="1.2"
            />
            <text
              x={43 + i * 44}
              y="79"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="12"
              fill="var(--foreground)"
            >
              {v}
            </text>
            <text
              x={65 + i * 44}
              y="79"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="12"
              fill="var(--primary)"
            >
              →
            </text>
          </g>
        ))}
        {/* Pivot lifted */}
        <rect x="160" y="32" width="38" height="24" rx="3" fill="var(--primary)" />
        <text
          x="179"
          y="48"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="12"
          fontWeight="600"
          fill="var(--primary-foreground)"
        >
          1
        </text>
        <path
          d="M 160 44 Q 82 32, 43 58"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <text x="20" y="112" fontFamily={F_SERIF} fontSize="11.5" fill="var(--muted-foreground)">
          Décale 5, 4, 2 vers la droite et insère 1.
        </text>
        <text
          x="20"
          y="130"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          Si déjà trié : 0 décalage → Θ(n)
        </text>

        {/* Divider */}
        <line x1="275" y1="12" x2="275" y2="142" stroke="var(--border)" />

        {/* Right: Selection */}
        <text
          x="295"
          y="22"
          fontFamily={F_SERIF}
          fontSize="12.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Tri par sélection (j = 2)
        </text>
        {[
          { v: 1, sorted: true },
          { v: 5, target: true },
          { v: 4, sorted: false },
          { v: 2, min: true },
        ].map((c, i) => {
          const x = 300 + i * 52;
          return (
            <g key={i}>
              <rect
                x={x}
                y="62"
                width="38"
                height="26"
                rx="3"
                fill={c.sorted ? "var(--accent)" : c.min ? "var(--primary)" : "var(--background)"}
                stroke={c.sorted || c.target || c.min ? "var(--primary)" : "var(--border)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 19}
                y="79"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="12"
                fontWeight="600"
                fill={c.min ? "var(--primary-foreground)" : "var(--foreground)"}
              >
                {c.v}
              </text>
            </g>
          );
        })}
        <path d="M 371 60 Q 423 36, 475 60" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
        <text
          x="423"
          y="42"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          échange ↔ (min = 2)
        </text>
        <text x="295" y="112" fontFamily={F_SERIF} fontSize="11.5" fill="var(--muted-foreground)">
          Parcourt tout A[j+1..n] à la recherche du min.
        </text>
        <text
          x="295"
          y="130"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          Même déjà trié : toujours Θ(n²)
        </text>
      </svg>
    </Figure>
  );
}

export function MergeSortTreeDiagram() {
  return (
    <Figure caption="Déroulement complet de Tri-Fusion : on coupe en deux jusqu'aux singletons, puis on fusionne deux listes triées en Θ(n).">
      <svg
        viewBox="0 0 560 225"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Arbre de Tri-Fusion"
      >
        {/* Labels */}
        <text
          x="12"
          y="34"
          fontFamily={F_SERIF}
          fontSize="11"
          fontWeight="600"
          fill="var(--muted-foreground)"
        >
          Diviser ↓
        </text>
        <text
          x="12"
          y="180"
          fontFamily={F_SERIF}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          Fusionner ↓
        </text>

        {/* Top row */}
        <rect
          x="195"
          y="12"
          width="190"
          height="24"
          rx="3"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.2"
        />
        <text
          x="290"
          y="28"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11.5"
          fill="var(--foreground)"
        >
          70 50 30 10 20 40 60
        </text>

        {/* Level 1 */}
        <line x1="255" y1="36" x2="185" y2="52" stroke="var(--border)" />
        <line x1="325" y1="36" x2="405" y2="52" stroke="var(--border)" />
        <rect
          x="125"
          y="52"
          width="120"
          height="22"
          rx="3"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text
          x="185"
          y="67"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--foreground)"
        >
          70 50 30 10
        </text>
        <rect
          x="355"
          y="52"
          width="100"
          height="22"
          rx="3"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text
          x="405"
          y="67"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--foreground)"
        >
          20 40 60
        </text>

        {/* Singletons */}
        <line x1="185" y1="74" x2="185" y2="92" stroke="var(--border)" strokeDasharray="2 2" />
        <line x1="405" y1="74" x2="405" y2="92" stroke="var(--border)" strokeDasharray="2 2" />
        {[70, 50, 30, 10, 20, 40, 60].map((v, idx) => {
          const x = 96 + idx * 54 + (idx >= 4 ? 22 : 0);
          return (
            <g key={idx}>
              <rect
                x={x}
                y="92"
                width="32"
                height="22"
                rx="2"
                fill="var(--muted)"
                stroke="var(--border)"
              />
              <text
                x={x + 16}
                y="107"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11"
                fill="var(--muted-foreground)"
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* Sorted pairs */}
        <line x1="112" y1="114" x2="139" y2="134" stroke="var(--primary)" />
        <line x1="166" y1="114" x2="139" y2="134" stroke="var(--primary)" />
        <line x1="220" y1="114" x2="247" y2="134" stroke="var(--primary)" />
        <line x1="274" y1="114" x2="247" y2="134" stroke="var(--primary)" />
        <line x1="350" y1="114" x2="377" y2="134" stroke="var(--primary)" />
        <line x1="404" y1="114" x2="377" y2="134" stroke="var(--primary)" />
        <line x1="458" y1="114" x2="458" y2="134" stroke="var(--primary)" />

        {[
          { x: 108, w: 62, t: "50  70" },
          { x: 216, w: 62, t: "10  30" },
          { x: 346, w: 62, t: "20  40" },
          { x: 440, w: 36, t: "60" },
        ].map((b, idx) => (
          <g key={idx}>
            <rect
              x={b.x}
              y="134"
              width={b.w}
              height="22"
              rx="3"
              fill="var(--background)"
              stroke="var(--primary)"
              strokeWidth="1.1"
            />
            <text
              x={b.x + b.w / 2}
              y="149"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fill="var(--foreground)"
            >
              {b.t}
            </text>
          </g>
        ))}

        {/* Sorted halves */}
        <line x1="139" y1="156" x2="190" y2="172" stroke="var(--primary)" />
        <line x1="247" y1="156" x2="190" y2="172" stroke="var(--primary)" />
        <line x1="377" y1="156" x2="408" y2="172" stroke="var(--primary)" />
        <line x1="458" y1="156" x2="408" y2="172" stroke="var(--primary)" />

        <rect
          x="130"
          y="172"
          width="120"
          height="22"
          rx="3"
          fill="var(--accent)"
          stroke="var(--primary)"
        />
        <text
          x="190"
          y="187"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--foreground)"
        >
          10 30 50 70
        </text>
        <rect
          x="358"
          y="172"
          width="100"
          height="22"
          rx="3"
          fill="var(--accent)"
          stroke="var(--primary)"
        />
        <text
          x="408"
          y="187"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--foreground)"
        >
          20 40 60
        </text>

        {/* Final merged */}
        <line x1="250" y1="188" x2="290" y2="198" stroke="var(--primary)" />
        <line x1="358" y1="188" x2="290" y2="198" stroke="var(--primary)" />
        <rect x="195" y="198" width="190" height="23" rx="3" fill="var(--primary)" />
        <text
          x="290"
          y="214"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary-foreground)"
        >
          10 20 30 40 50 60 70
        </text>
      </svg>
    </Figure>
  );
}

export function BinarySearchAndExpDiagram() {
  const arr = [3, 7, 12, 18, 25, 31, 40, 52];
  return (
    <Figure caption="En haut : recherche dichotomique de x = 31 (la moitié gauche est éliminée d'un coup). En bas : PuissDyn(2, 13) en 4 étapes au lieu de 13.">
      <svg
        viewBox="0 0 560 175"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Recherche dichotomique et exponentiation rapide"
      >
        {/* Step 1 */}
        <text
          x="14"
          y="29"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Étape 1 :
        </text>
        {arr.map((v, i) => {
          const x = 82 + i * 44;
          const isMid = i === 3;
          return (
            <g key={`s1-${i}`}>
              <rect
                x={x}
                y="12"
                width="38"
                height="24"
                rx="2"
                fill={isMid ? "var(--accent)" : "var(--background)"}
                stroke={isMid ? "var(--primary)" : "var(--foreground)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 19}
                y="28"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11.5"
                fontWeight={isMid ? "600" : "400"}
                fill={isMid ? "var(--primary)" : "var(--foreground)"}
              >
                {v}
              </text>
            </g>
          );
        })}
        <text
          x="233"
          y="49"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="9.5"
          fill="var(--primary)"
        >
          m=4 (18 &lt; 31)
        </text>
        <text x="445" y="28" fontFamily={F_SERIF} fontSize="11" fill="var(--muted-foreground)">
          → garder droite
        </text>

        {/* Step 2 */}
        <text
          x="14"
          y="81"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Étape 2 :
        </text>
        {arr.map((v, i) => {
          const x = 82 + i * 44;
          const eliminated = i < 4;
          const found = i === 5;
          return (
            <g key={`s2-${i}`}>
              <rect
                x={x}
                y="64"
                width="38"
                height="24"
                rx="2"
                fill={found ? "var(--primary)" : eliminated ? "var(--muted)" : "var(--background)"}
                stroke={
                  found ? "var(--primary)" : eliminated ? "var(--border)" : "var(--foreground)"
                }
                strokeWidth="1.2"
              />
              <text
                x={x + 19}
                y="80"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11.5"
                fontWeight={found ? "600" : "400"}
                fill={
                  found
                    ? "var(--primary-foreground)"
                    : eliminated
                      ? "var(--muted-foreground)"
                      : "var(--foreground)"
                }
                opacity={eliminated ? 0.5 : 1}
              >
                {v}
              </text>
            </g>
          );
        })}
        <text
          x="321"
          y="101"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="9.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          m=6 (trouvé !)
        </text>

        {/* Divider */}
        <line x1="14" y1="114" x2="546" y2="114" stroke="var(--border)" strokeDasharray="3 3" />

        {/* Fast exp */}
        <text
          x="14"
          y="142"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          PuissDyn(2, 13) :
        </text>
        {[
          { t: "2¹³", w: 46, x: 122 },
          { t: "2·(2⁶)²", w: 72, x: 188 },
          { t: "(2³)²", w: 60, x: 280 },
          { t: "2·(2¹)²", w: 72, x: 360 },
          { t: "= 8192", w: 68, x: 452, final: true },
        ].map((step, i) => (
          <g key={i}>
            <rect
              x={step.x}
              y="126"
              width={step.w}
              height="24"
              rx="3"
              fill={step.final ? "var(--accent)" : "var(--background)"}
              stroke={step.final ? "var(--primary)" : "var(--foreground)"}
              strokeWidth="1.1"
            />
            <text
              x={step.x + step.w / 2}
              y="142"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fontWeight={step.final ? "600" : "400"}
              fill={step.final ? "var(--primary)" : "var(--foreground)"}
            >
              {step.t}
            </text>
            {i < 4 && (
              <text
                x={step.x + step.w + 10}
                y="142"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11"
                fill="var(--muted-foreground)"
              >
                →
              </text>
            )}
          </g>
        ))}
        <text
          x="290"
          y="166"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          L'exposant est divisé par 2 à chaque appel → O(log n)
        </text>
      </svg>
    </Figure>
  );
}

export function HeapDualDiagram() {
  const heap = [25, 13, 20, 8, 7, 17, 2, 5, 4];
  const nodes = [
    { idx: 1, val: 25, x: 280, y: 24 },
    { idx: 2, val: 13, x: 165, y: 66, hl: true },
    { idx: 3, val: 20, x: 395, y: 66 },
    { idx: 4, val: 8, x: 105, y: 108, child: true },
    { idx: 5, val: 7, x: 225, y: 108, child: true },
    { idx: 6, val: 17, x: 345, y: 108 },
    { idx: 7, val: 2, x: 445, y: 108 },
    { idx: 8, val: 5, x: 75, y: 146 },
    { idx: 9, val: 4, x: 135, y: 146 },
  ];
  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
    [3, 7],
    [3, 8],
  ];

  return (
    <Figure caption="Double lecture d'un tas-max : chaque père à l'indice i est lié directement aux cases 2i et 2i+1 du tableau (ex. i = 2 → 4 et 5).">
      <svg
        viewBox="0 0 560 245"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Représentation arbre et tableau d'un tas-max"
      >
        {/* Edges */}
        {edges.map(([a, b], idx) => {
          const p = nodes[a]!;
          const c = nodes[b]!;
          const isHl = a === 1;
          return (
            <line
              key={idx}
              x1={p.x}
              y1={p.y}
              x2={c.x}
              y2={c.y}
              stroke={isHl ? "var(--primary)" : "var(--border)"}
              strokeWidth={isHl ? "1.6" : "1.2"}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => (
          <g key={n.idx}>
            <circle
              cx={n.x}
              cy={n.y}
              r="14"
              fill={n.hl ? "var(--primary)" : n.child ? "var(--accent)" : "var(--background)"}
              stroke={n.hl || n.child ? "var(--primary)" : "var(--foreground)"}
              strokeWidth="1.3"
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fontWeight="600"
              fill={n.hl ? "var(--primary-foreground)" : "var(--foreground)"}
            >
              {n.val}
            </text>
            <text
              x={n.x + 17}
              y={n.y - 6}
              fontFamily={F_MONO}
              fontSize="9"
              fill="var(--muted-foreground)"
            >
              {n.idx}
            </text>
          </g>
        ))}

        {/* Array */}
        {heap.map((v, idx) => {
          const x = 68 + idx * 48;
          const is2 = idx === 1;
          const is4or5 = idx === 3 || idx === 4;
          return (
            <g key={idx}>
              <rect
                x={x}
                y="186"
                width="42"
                height="26"
                rx="2"
                fill={is2 ? "var(--primary)" : is4or5 ? "var(--accent)" : "var(--background)"}
                stroke={is2 || is4or5 ? "var(--primary)" : "var(--foreground)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 21}
                y="203"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11.5"
                fontWeight="600"
                fill={is2 ? "var(--primary-foreground)" : "var(--foreground)"}
              >
                {v}
              </text>
              <text
                x={x + 21}
                y="224"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="9.5"
                fill="var(--muted-foreground)"
              >
                [{idx + 1}]
              </text>
            </g>
          );
        })}

        {/* Arcs showing 2i and 2i+1 */}
        <path
          d="M 137 184 Q 185 162, 233 184"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.3"
        />
        <path
          d="M 137 184 Q 209 152, 281 184"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.3"
        />
        <text
          x="209"
          y="162"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="9.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          2i et 2i+1
        </text>
      </svg>
    </Figure>
  );
}

export function QuicksortPartitionDiagram() {
  const arr = [
    { v: 2, cls: "le" },
    { v: 1, cls: "le" },
    { v: 3, cls: "le" },
    { v: 4, cls: "piv" },
    { v: 8, cls: "gt" },
    { v: 7, cls: "gt" },
    { v: 5, cls: "gt" },
    { v: 6, cls: "gt" },
  ];

  return (
    <Figure caption="Résultat de Partition(A, p, r) avec pivot = 4 : tout ce qui est à gauche est ≤ 4, tout ce qui est à droite est > 4. L'équilibre des coupes décide du coût.">
      <svg
        viewBox="0 0 560 175"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Partition et cas du tri rapide"
      >
        {/* Partitioned array */}
        {arr.map((c, idx) => {
          const x = 92 + idx * 48;
          const isPiv = c.cls === "piv";
          const isLe = c.cls === "le";
          return (
            <g key={idx}>
              <rect
                x={x}
                y="22"
                width="42"
                height="26"
                rx="3"
                fill={isPiv ? "var(--primary)" : isLe ? "var(--accent)" : "var(--muted)"}
                stroke={isPiv || isLe ? "var(--primary)" : "var(--border)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 21}
                y="39"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="12"
                fontWeight="600"
                fill={isPiv ? "var(--primary-foreground)" : "var(--foreground)"}
              >
                {c.v}
              </text>
            </g>
          );
        })}
        <text
          x="161"
          y="14"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fill="var(--primary)"
        >
          ≤ pivot (4)
        </text>
        <text
          x="257"
          y="62"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="10"
          fontWeight="600"
          fill="var(--primary)"
        >
          pivot q
        </text>
        <text
          x="377"
          y="14"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          &gt; pivot (4)
        </text>

        <line x1="20" y1="78" x2="540" y2="78" stroke="var(--border)" strokeDasharray="3 3" />

        {/* Best vs Worst mini trees */}
        <text
          x="140"
          y="98"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Meilleur cas : coupes égales → Θ(n log n)
        </text>
        <line x1="140" y1="112" x2="96" y2="134" stroke="var(--primary)" strokeWidth="1.3" />
        <line x1="140" y1="112" x2="184" y2="134" stroke="var(--primary)" strokeWidth="1.3" />
        <line x1="96" y1="134" x2="74" y2="156" stroke="var(--border)" />
        <line x1="96" y1="134" x2="118" y2="156" stroke="var(--border)" />
        <line x1="184" y1="134" x2="162" y2="156" stroke="var(--border)" />
        <line x1="184" y1="134" x2="206" y2="156" stroke="var(--border)" />
        <circle cx="140" cy="112" r="5" fill="var(--primary)" />
        {[96, 184].map((x) => (
          <circle key={x} cx={x} cy="134" r="4.5" fill="var(--accent)" stroke="var(--primary)" />
        ))}
        {[74, 118, 162, 206].map((x) => (
          <circle key={x} cx={x} cy="156" r="4" fill="var(--muted)" stroke="var(--border)" />
        ))}

        <line x1="280" y1="86" x2="280" y2="165" stroke="var(--border)" />

        <text
          x="420"
          y="98"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          Pire cas (déjà trié) : 0 / n−1 → Θ(n²)
        </text>
        <line x1="370" y1="110" x2="395" y2="124" stroke="var(--primary)" strokeWidth="1.3" />
        <line x1="395" y1="124" x2="420" y2="138" stroke="var(--primary)" strokeWidth="1.3" />
        <line x1="420" y1="138" x2="445" y2="152" stroke="var(--primary)" strokeWidth="1.3" />
        <line x1="445" y1="152" x2="470" y2="164" stroke="var(--primary)" strokeWidth="1.3" />
        {[
          [370, 110],
          [395, 124],
          [420, 138],
          [445, 152],
          [470, 164],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="4.5"
            fill={i === 0 ? "var(--primary)" : "var(--accent)"}
            stroke="var(--primary)"
          />
        ))}
      </svg>
    </Figure>
  );
}

export function PlscTransitionsDiagram() {
  return (
    <Figure caption="À gauche : les 3 transitions pour remplir c[i, j]. À droite : mini exemple sur X = ABC et Y = BCB (PLSC = BC, longueur 2).">
      <svg
        viewBox="0 0 560 165"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Transitions PLSC et mini exemple"
      >
        {/* Left: 2x2 rule */}
        <text
          x="20"
          y="20"
          fontFamily={F_SERIF}
          fontSize="12"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Règle de calcul de c[i, j]
        </text>
        <rect
          x="28"
          y="36"
          width="84"
          height="44"
          rx="2"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text
          x="70"
          y="62"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          c[i−1, j−1]
        </text>
        <rect
          x="122"
          y="36"
          width="84"
          height="44"
          rx="2"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text
          x="164"
          y="62"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          c[i−1, j]
        </text>
        <rect
          x="28"
          y="90"
          width="84"
          height="44"
          rx="2"
          fill="var(--background)"
          stroke="var(--border)"
        />
        <text
          x="70"
          y="116"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          c[i, j−1]
        </text>
        <rect
          x="122"
          y="90"
          width="84"
          height="44"
          rx="2"
          fill="var(--accent)"
          stroke="var(--primary)"
          strokeWidth="1.5"
        />
        <text
          x="164"
          y="116"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          c[i, j]
        </text>

        {/* Arrows */}
        <line x1="106" y1="74" x2="128" y2="94" stroke="var(--primary)" strokeWidth="1.8" />
        <line x1="164" y1="80" x2="164" y2="90" stroke="var(--foreground)" strokeWidth="1.5" />
        <line x1="112" y1="112" x2="122" y2="112" stroke="var(--foreground)" strokeWidth="1.5" />
        <text x="22" y="152" fontFamily={F_SERIF} fontSize="11" fill="var(--primary)">
          ↖ +1 si xᵢ = yⱼ &nbsp;|&nbsp; max(↑, ←) sinon
        </text>

        {/* Divider */}
        <line x1="258" y1="14" x2="258" y2="152" stroke="var(--border)" />

        {/* Right: 4x4 concrete example X=ABC, Y=BCB */}
        <text
          x="282"
          y="20"
          fontFamily={F_SERIF}
          fontSize="12"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Mini exemple : X = ABC, Y = BCB
        </text>
        {["∅", "B", "C", "B"].map((ch, j) => (
          <text
            key={j}
            x={358 + j * 44}
            y="42"
            textAnchor="middle"
            fontFamily={F_MONO}
            fontSize="11"
            fontWeight="600"
            fill="var(--foreground)"
          >
            {ch}
          </text>
        ))}
        {[
          { lbl: "∅", row: ["0", "0", "0", "0"] },
          { lbl: "A", row: ["0", "0↑", "0↑", "0↑"] },
          { lbl: "B", row: ["0", "1↖", "1←", "1↖"] },
          { lbl: "C", row: ["0", "1↑", "2↖", "2←"] },
        ].map((r, i) => (
          <g key={i}>
            <text
              x="315"
              y={68 + i * 24}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fontWeight="600"
              fill="var(--foreground)"
            >
              {r.lbl}
            </text>
            {r.row.map((cell, j) => {
              const isMatch = (i === 2 && j === 1) || (i === 3 && j === 2);
              const isFinal = i === 3 && j === 3;
              return (
                <g key={j}>
                  <rect
                    x={338 + j * 44}
                    y={52 + i * 24}
                    width="40"
                    height="22"
                    rx="2"
                    fill={isMatch ? "var(--accent)" : isFinal ? "var(--card)" : "var(--background)"}
                    stroke={isMatch ? "var(--primary)" : "var(--border)"}
                    strokeWidth={isMatch ? "1.3" : "1"}
                  />
                  <text
                    x={358 + j * 44}
                    y={67 + i * 24}
                    textAnchor="middle"
                    fontFamily={F_MONO}
                    fontSize="10.5"
                    fontWeight={isMatch ? "600" : "400"}
                    fill={isMatch ? "var(--primary)" : "var(--foreground)"}
                  >
                    {cell}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        <text
          x="414"
          y="156"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          Chemin : (3,3)← → (3,2)↖[C] → (2,1)↖[B] ⇒ BC
        </text>
      </svg>
    </Figure>
  );
}

export function HuffmanTreeDiagram() {
  return (
    <Figure caption="Arbre de Huffman final (gauche = 0, droite = 1) : les lettres fréquentes restent près de la racine (a = 0), les rares descendent (f = 1100, e = 1101).">
      <svg
        viewBox="0 0 560 250"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Arbre binaire de Huffman"
      >
        {/* Edges */}
        {/* Root 100 (220, 26) -> a (95, 86) & 55 (345, 86) */}
        <line x1="220" y1="26" x2="95" y2="86" stroke="var(--foreground)" strokeWidth="1.4" />
        <line x1="220" y1="26" x2="345" y2="86" stroke="var(--foreground)" strokeWidth="1.4" />
        <text
          x="148"
          y="48"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          0
        </text>
        <text
          x="288"
          y="48"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          1
        </text>

        {/* 55 (345, 86) -> 25 (235, 146) & 30 (445, 146) */}
        <line x1="345" y1="86" x2="235" y2="146" stroke="var(--foreground)" strokeWidth="1.3" />
        <line x1="345" y1="86" x2="445" y2="146" stroke="var(--foreground)" strokeWidth="1.3" />
        <text
          x="282"
          y="110"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          0
        </text>
        <text
          x="402"
          y="110"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          1
        </text>

        {/* 25 (235, 146) -> c (185, 206) & b (285, 206) */}
        <line x1="235" y1="146" x2="185" y2="206" stroke="var(--foreground)" strokeWidth="1.2" />
        <line x1="235" y1="146" x2="285" y2="206" stroke="var(--foreground)" strokeWidth="1.2" />
        <text
          x="200"
          y="175"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          0
        </text>
        <text
          x="266"
          y="175"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          1
        </text>

        {/* 30 (445, 146) -> 14 (385, 186) & d (505, 206) */}
        <line x1="445" y1="146" x2="385" y2="186" stroke="var(--foreground)" strokeWidth="1.2" />
        <line x1="445" y1="146" x2="505" y2="206" stroke="var(--foreground)" strokeWidth="1.2" />
        <text
          x="407"
          y="162"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          0
        </text>
        <text
          x="482"
          y="172"
          fontFamily={F_MONO}
          fontSize="11"
          fontWeight="600"
          fill="var(--primary)"
        >
          1
        </text>

        {/* 14 (385, 186) -> f (345, 224) & e (425, 224) */}
        <line x1="385" y1="186" x2="345" y2="220" stroke="var(--foreground)" strokeWidth="1.2" />
        <line x1="385" y1="186" x2="425" y2="220" stroke="var(--foreground)" strokeWidth="1.2" />
        <text
          x="357"
          y="204"
          fontFamily={F_MONO}
          fontSize="10.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          0
        </text>
        <text
          x="410"
          y="204"
          fontFamily={F_MONO}
          fontSize="10.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          1
        </text>

        {/* Internal nodes */}
        {[
          { x: 220, y: 26, v: "100" },
          { x: 345, y: 86, v: "55" },
          { x: 235, y: 146, v: "25" },
          { x: 445, y: 146, v: "30" },
          { x: 385, y: 186, v: "14" },
        ].map((n, i) => (
          <g key={i}>
            <circle
              cx={n.x}
              cy={n.y}
              r="15"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="1.3"
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11"
              fontWeight="600"
              fill="var(--foreground)"
            >
              {n.v}
            </text>
          </g>
        ))}

        {/* Leaves */}
        {[
          { x: 95, y: 86, label: "a : 45", code: "0" },
          { x: 185, y: 206, label: "c : 12", code: "100" },
          { x: 285, y: 206, label: "b : 13", code: "101" },
          { x: 345, y: 222, label: "f : 5", code: "1100" },
          { x: 425, y: 222, label: "e : 9", code: "1101" },
          { x: 505, y: 206, label: "d : 16", code: "111" },
        ].map((l) => (
          <g key={l.label}>
            <rect
              x={l.x - 28}
              y={l.y - 12}
              width="56"
              height="22"
              rx="3"
              fill="var(--accent)"
              stroke="var(--primary)"
              strokeWidth="1.3"
            />
            <text
              x={l.x}
              y={l.y + 3}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="10.5"
              fontWeight="600"
              fill="var(--foreground)"
            >
              {l.label}
            </text>
            <text
              x={l.x}
              y={l.y + 22}
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="10.5"
              fontWeight="600"
              fill="var(--primary)"
            >
              {l.code}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  );
}

export function TwoSumVisualDiagram() {
  return (
    <Figure caption="ChercheDeux(A, 12) : on trie d'abord en Θ(n log n), puis pour chaque A[i] on cherche 12 − A[i] uniquement dans A[i+1..n].">
      <svg
        viewBox="0 0 560 115"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Principe de ChercheDeux par tri puis dichotomie"
      >
        <text
          x="16"
          y="29"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--muted-foreground)"
        >
          Entrée :
        </text>
        {[8, 1, 5, 3, 9].map((v, i) => (
          <g key={`in-${i}`}>
            <rect
              x={80 + i * 38}
              y="12"
              width="32"
              height="24"
              rx="2"
              fill="var(--background)"
              stroke="var(--border)"
            />
            <text
              x={96 + i * 38}
              y="28"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11.5"
              fill="var(--muted-foreground)"
            >
              {v}
            </text>
          </g>
        ))}

        <text
          x="292"
          y="28"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          Tri-Fusion →
        </text>

        {[1, 3, 5, 8, 9].map((v, i) => (
          <g key={`st-${i}`}>
            <rect
              x={346 + i * 38}
              y="12"
              width="32"
              height="24"
              rx="2"
              fill="var(--background)"
              stroke="var(--foreground)"
            />
            <text
              x={362 + i * 38}
              y="28"
              textAnchor="middle"
              fontFamily={F_MONO}
              fontSize="11.5"
              fontWeight="600"
              fill="var(--foreground)"
            >
              {v}
            </text>
          </g>
        ))}

        {/* Search window at i=2 */}
        <text
          x="16"
          y="82"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          i = 2 (A[2] = 3) :
        </text>
        {[1, 3, 5, 8, 9].map((v, i) => {
          const x = 148 + i * 44;
          const isPick = i === 1;
          const isMatch = i === 4;
          const inWindow = i >= 2;
          return (
            <g key={`sr-${i}`}>
              <rect
                x={x}
                y="64"
                width="38"
                height="24"
                rx="2"
                fill={
                  isPick || isMatch ? "var(--primary)" : inWindow ? "var(--accent)" : "var(--muted)"
                }
                stroke={inWindow || isPick ? "var(--primary)" : "var(--border)"}
                strokeWidth="1.2"
              />
              <text
                x={x + 19}
                y="80"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="11.5"
                fontWeight="600"
                fill={isPick || isMatch ? "var(--primary-foreground)" : "var(--foreground)"}
              >
                {v}
              </text>
            </g>
          );
        })}
        <text x="380" y="79" fontFamily={F_SERIF} fontSize="11" fill="var(--primary)">
          RechDicho(12 − 3 = 9) dans A[3..5] ✓
        </text>
        <text
          x="302"
          y="104"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="10.5"
          fill="var(--muted-foreground)"
        >
          Zone de recherche dichotomique O(log n)
        </text>
      </svg>
    </Figure>
  );
}

export function HeapBuildStepsDiagram() {
  const renderMiniHeap = (
    vals: number[],
    offsetX: number,
    title: string,
    hlIndices: number[],
    swapLabel?: string,
  ) => {
    const pos = [
      { x: 85, y: 38 },
      { x: 46, y: 74 },
      { x: 124, y: 74 },
      { x: 26, y: 112 },
      { x: 66, y: 112 },
      { x: 104, y: 112 },
      { x: 144, y: 112 },
      { x: 14, y: 146 },
      { x: 38, y: 146 },
    ];
    const edges: Array<[number, number]> = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
      [3, 7],
      [3, 8],
    ];
    return (
      <g transform={`translate(${offsetX}, 0)`}>
        <text
          x="85"
          y="16"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          {title}
        </text>
        {edges.map(([a, b], idx) => (
          <line
            key={idx}
            x1={pos[a]!.x}
            y1={pos[a]!.y}
            x2={pos[b]!.x}
            y2={pos[b]!.y}
            stroke="var(--border)"
            strokeWidth="1.1"
          />
        ))}
        {vals.map((v, idx) => {
          const p = pos[idx]!;
          const hl = hlIndices.includes(idx);
          return (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r="11.5"
                fill={hl ? "var(--primary)" : "var(--background)"}
                stroke={hl ? "var(--primary)" : "var(--foreground)"}
                strokeWidth="1.1"
              />
              <text
                x={p.x}
                y={p.y + 3.5}
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="10"
                fontWeight="600"
                fill={hl ? "var(--primary-foreground)" : "var(--foreground)"}
              >
                {v}
              </text>
            </g>
          );
        })}
        {swapLabel && (
          <text
            x="85"
            y="172"
            textAnchor="middle"
            fontFamily={F_SERIF}
            fontSize="10.5"
            fill="var(--primary)"
          >
            {swapLabel}
          </text>
        )}
      </g>
    );
  };

  return (
    <Figure caption="Phase 1 (Construire-Tas) sur ⟨5, 13, 2, 25, 7, 17, 20, 8, 4⟩ : on répare de bas en haut (i = 4 → 1) jusqu'à obtenir le tas-max avec 25 en racine.">
      <svg
        viewBox="0 0 560 182"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Étapes de Construire-Tas"
      >
        {renderMiniHeap(
          [5, 13, 2, 25, 7, 17, 20, 8, 4],
          6,
          "1. Tableau initial",
          [2, 6],
          "A[3]=2 < A[7]=20",
        )}
        <text x="184" y="92" fontFamily={F_MONO} fontSize="14" fill="var(--primary)">
          →
        </text>
        {renderMiniHeap(
          [5, 25, 20, 13, 7, 17, 2, 8, 4],
          195,
          "2. Après i = 3 et i = 2",
          [0],
          "5 descend : 25 → 13 → 8",
        )}
        <text x="373" y="92" fontFamily={F_MONO} fontSize="14" fill="var(--primary)">
          →
        </text>
        {renderMiniHeap(
          [25, 13, 20, 8, 7, 17, 2, 5, 4],
          384,
          "3. Tas-max construit",
          [0, 7],
          "Prêt pour TriTas",
        )}
      </svg>
    </Figure>
  );
}

export function WeightedSearchBarsDiagram() {
  const n = 6;
  const denom = (n * (n + 1)) / 2; // 21
  return (
    <Figure caption="Modèle probabiliste de RechSeq (illustré pour n = 6) : les premières cases ont un poids linéaire décroissant (présence q), tandis que l'absence (1 − q) coûte toujours n comparaisons.">
      <svg
        viewBox="0 0 560 140"
        className="mx-auto block h-auto w-full max-w-[740px]"
        role="img"
        aria-label="Distribution pondérée de RechSeq"
      >
        <text
          x="20"
          y="18"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Présent dans L (proba q) : pᵢ ∝ (n − i + 1)
        </text>
        {[1, 2, 3, 4, 5, 6].map((i) => {
          const w = n - i + 1;
          const barH = w * 11;
          const x = 32 + (i - 1) * 48;
          return (
            <g key={i}>
              <rect
                x={x}
                y={102 - barH}
                width="32"
                height={barH}
                rx="2"
                fill="var(--accent)"
                stroke="var(--primary)"
                strokeWidth="1.2"
              />
              <text
                x={x + 16}
                y={96 - barH}
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="9.5"
                fill="var(--primary)"
              >
                {w}/{denom}
              </text>
              <text
                x={x + 16}
                y="118"
                textAnchor="middle"
                fontFamily={F_MONO}
                fontSize="10"
                fill="var(--muted-foreground)"
              >
                i={i}
              </text>
            </g>
          );
        })}

        <line x1="340" y1="14" x2="340" y2="124" stroke="var(--border)" />

        <text
          x="450"
          y="18"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Absent de L (proba 1 − q)
        </text>
        <rect
          x="372"
          y="42"
          width="156"
          height="58"
          rx="3"
          fill="var(--muted)"
          stroke="var(--border)"
          strokeWidth="1.2"
        />
        <text
          x="450"
          y="67"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--foreground)"
        >
          Parcourt tout le tableau
        </text>
        <text
          x="450"
          y="86"
          textAnchor="middle"
          fontFamily={F_MONO}
          fontSize="11.5"
          fontWeight="600"
          fill="var(--primary)"
        >
          Coût = n comparaisons
        </text>
        <text
          x="450"
          y="122"
          textAnchor="middle"
          fontFamily={F_SERIF}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          Espérance : q·(n+2)/3 + (1−q)·n
        </text>
      </svg>
    </Figure>
  );
}
