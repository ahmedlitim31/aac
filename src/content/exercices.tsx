import { AnimatedHeapSort, AnimatedHuffman } from "@/components/animations";
import { F, Key, Method, Pattern, Trap, type Part } from "@/components/book";
import {
  HeapBuildStepsDiagram,
  HuffmanTreeDiagram,
  TwoSumVisualDiagram,
  WeightedSearchBarsDiagram,
} from "@/components/diagrams";

export const exercices: Part = {
  title: "Exercices corrigés par type de question",
  chapters: [
    {
      id: "ex-invariant",
      title: "Prouver un algorithme par invariant et calculer son coût",
      body: (
        <>
          <Pattern>
            Écrire le pseudo-code d'un algorithme itératif, prouver sa correction avec un invariant
            de boucle, puis calculer son coût exact et asymptotique.
          </Pattern>
          <p>
            <strong>Énoncé :</strong> On considère le tri par sélection <code>TRISEL(A)</code> sur
            un tableau <span className="math">A[1..n]</span> : à chaque étape{" "}
            <span className="math">j</span>, il cherche le plus petit élément de{" "}
            <span className="math">A[j..n]</span> et l'échange avec{" "}
            <span className="math">A[j]</span>.
          </p>
          <h3>1. Pseudo-code</h3>
          <pre>
            <code>{`TRISEL(A)
  n ← longueur(A)
  for j ← 1 to n − 1 do
    min ← j
    for i ← j + 1 to n do
      if A[i] < A[min] then
        min ← i
    échanger A[j] et A[min]`}</code>
          </pre>
          <h3>2. Invariant et preuve en 3 étapes</h3>
          <p>
            <strong>Invariant INV(j) :</strong> Au début de chaque itération{" "}
            <span className="math">j</span> de la boucle externe, le sous-tableau{" "}
            <span className="math">A[1..j−1]</span> contient les <span className="math">j−1</span>{" "}
            plus petits éléments de <span className="math">A</span>, triés par ordre croissant.
          </p>
          <ul>
            <li>
              <strong>Initialisation :</strong> Avant la première itération (
              <span className="math">j = 1</span>), <span className="math">A[1..0]</span> est vide :
              il contient trivialement les 0 plus petits éléments, triés.
            </li>
            <li>
              <strong>Maintenance :</strong> Supposons INV(j) vraie. La boucle interne trouve
              l'indice <code>min</code> du plus petit élément de{" "}
              <span className="math">A[j..n]</span>. Comme <span className="math">A[1..j−1]</span>{" "}
              contient déjà les <span className="math">j−1</span> plus petits éléments de{" "}
              <span className="math">A</span>, <span className="math">A[min]</span> est supérieur ou
              égal à tous les éléments de <span className="math">A[1..j−1]</span>, et inférieur ou
              égal à tous ceux de <span className="math">A[j..n]</span>. Après l'échange avec{" "}
              <span className="math">A[j]</span>, le sous-tableau{" "}
              <span className="math">A[1..j]</span> contient les <span className="math">j</span>{" "}
              plus petits éléments triés. INV(j+1) est donc vraie.
            </li>
            <li>
              <strong>Terminaison :</strong> La boucle se termine à{" "}
              <span className="math">j = n</span>. Par INV(n),{" "}
              <span className="math">A[1..n−1]</span> contient les <span className="math">n−1</span>{" "}
              plus petits éléments triés. L'élément restant <span className="math">A[n]</span> est
              nécessairement le plus grand, donc <span className="math">A[1..n]</span> est
              entièrement trié.
            </li>
          </ul>
          <h3>3. Coût dans le meilleur et dans le pire des cas</h3>
          <p>
            La boucle interne parcourt toujours tous les indices de{" "}
            <span className="math">j+1</span> à <span className="math">n</span>, quelle que soit
            l'ordre initial des valeurs :
          </p>
          <F>C(n) = (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 = ½ n² − ½ n</F>
          <p>
            Donc <strong>Min(n) = Max(n) = Θ(n²)</strong>.
          </p>
        </>
      ),
    },
    {
      id: "ex-tri-dichotomie",
      title: "Concevoir un algorithme en Θ(n log n) par tri + dichotomie",
      body: (
        <>
          <Pattern>
            Trouver deux éléments (ou une paire satisfaisant une contrainte) en passant de O(n²)
            naïf à Θ(n log n) grâce au tri par fusion suivi d'une recherche dichotomique.
          </Pattern>
          <p>
            <strong>Énoncé :</strong> Étant donné un tableau d'entiers{" "}
            <span className="math">A[1..n]</span> et un entier <span className="math">x</span>,
            décider s'il existe deux indices distincts <span className="math">i ≠ j</span> tels que{" "}
            <span className="math">A[i] + A[j] = x</span> en temps <strong>Θ(n log n)</strong>.
          </p>
          <h3>Idée</h3>
          <p>
            Une double boucle naïve testerait toutes les paires en Θ(n²). Si l'on trie d'abord{" "}
            <span className="math">A</span> avec <code>Tri-Fusion</code> en Θ(n log n), on peut
            ensuite fixer chaque <span className="math">A[i]</span> et chercher son complément{" "}
            <span className="math">x − A[i]</span> par recherche dichotomique en O(log n).
          </p>
          <TwoSumVisualDiagram />
          <pre>
            <code>{`ChercheDeux(A[1..n], x)
  Tri-Fusion(A, 1, n)                // Θ(n log n)
  for i ← 1 to n − 1 do              // n − 1 itérations
    cible ← x − A[i]
    j ← RechDicho(A, cible, i + 1, n)  // O(log n) dans A[i+1..n]
    if j ≠ −1 then
      return (i, j)
  return (−1, −1)`}</code>
          </pre>
          <h3>Complexité</h3>
          <ul>
            <li>Tri par fusion : Θ(n log n).</li>
            <li>
              Boucle <code>for</code> : au plus <span className="math">n − 1</span> appels à{" "}
              <code>RechDicho</code>, chacun en O(log n), soit O(n log n) (et Θ(n log n) dans le
              pire cas si la paire n'existe pas).
            </li>
            <li>
              Total : Θ(n log n) + O(n log n) = <strong>Θ(n log n)</strong>.
            </li>
          </ul>
          <Trap>
            <p>
              Cherche toujours dans <code>A[i+1..n]</code> (et non dans tout <code>A[1..n]</code>) :
              si <span className="math">x = 2·A[i]</span> et que <span className="math">A[i]</span>{" "}
              n'apparaît qu'une fois, chercher sur tout le tableau renverrait <code>(i, i)</code> au
              lieu de deux éléments distincts.
            </p>
          </Trap>
        </>
      ),
    },
    {
      id: "ex-landau",
      title: "Prouver des bornes asymptotiques O, Ω, Θ",
      body: (
        <>
          <Pattern>
            Simplifier un polynôme avec Θ, tester si une identité exponentielle est vraie ou fausse,
            et encadrer une fonction à l'aide des constantes c, n₀ de la définition.
          </Pattern>
          <h3>1. Simplifier un polynôme : n³/1000 − 100n² − 100n + 3</h3>
          <p>On applique la règle de la limite avec g(n) = n³ :</p>
          <F>
            lim<sub>n→∞</sub> (n³/1000 − 100n² − 100n + 3) / n³ = lim<sub>n→∞</sub> (1/1000 − 100/n
            − 100/n² + 3/n³) = 1/1000
          </F>
          <p>
            Comme 0 &lt; 1/1000 &lt; ∞, on conclut que{" "}
            <strong>n³/1000 − 100n² − 100n + 3 = Θ(n³)</strong>.
          </p>

          <h3>2. Tester des identités exponentielles : 2ⁿ⁺¹ = O(2ⁿ) et 2²ⁿ = O(2ⁿ)</h3>
          <ul>
            <li>
              <strong>
                2<sup>n+1</sup> = O(2<sup>n</sup>) : VRAI.
              </strong>{" "}
              Pour tout <span className="math">n ≥ 1</span>, on a{" "}
              <span className="math">
                2<sup>n+1</sup> = 2 · 2<sup>n</sup>
              </span>
              . La définition est satisfaite avec <span className="math">c = 2</span> et{" "}
              <span className="math">
                n<sub>0</sub> = 1
              </span>
              .
            </li>
            <li>
              <strong>
                2<sup>2n</sup> = O(2<sup>n</sup>) : FAUX.
              </strong>{" "}
              Raisonnement par l'absurde : s'il existait <span className="math">c &gt; 0</span> et{" "}
              <span className="math">
                n<sub>0</sub>
              </span>{" "}
              tels que{" "}
              <span className="math">
                2<sup>2n</sup> ≤ c · 2<sup>n</sup>
              </span>{" "}
              pour tout{" "}
              <span className="math">
                n &gt; n<sub>0</sub>
              </span>
              , comme{" "}
              <span className="math">
                2<sup>2n</sup> = 2<sup>n</sup> · 2<sup>n</sup>
              </span>
              , on obtiendrait en simplifiant par <span className="math">2ⁿ</span> :{" "}
              <span className="math">2ⁿ ≤ c</span> pour tout{" "}
              <span className="math">
                n &gt; n<sub>0</sub>
              </span>
              . C'est impossible car <span className="math">2ⁿ → +∞</span>.
            </li>
          </ul>

          <h3>3. Encadrement par la définition : (n + a)ᵇ = Θ(nᵇ) pour a, b ∈ ℝ, b &gt; 0</h3>
          <p>
            On cherche <span className="math">c₁, c₂ &gt; 0</span> et{" "}
            <span className="math">n₀</span> tels que{" "}
            <span className="math">c₁ nᵇ ≤ (n + a)ᵇ ≤ c₂ nᵇ</span> pour tout{" "}
            <span className="math">n ≥ n₀</span>.
          </p>
          <p>
            Prenons <span className="math">n ≥ 2|a|</span> (ce qui assure{" "}
            <span className="math">|a| ≤ n/2 ≤ n</span>). Alors :
          </p>
          <ul>
            <li>
              <span className="math">n + a ≤ n + |a| ≤ n + n = 2n</span>
            </li>
            <li>
              <span className="math">n + a ≥ n − |a| ≥ n − n/2 = n/2 &gt; 0</span>
            </li>
          </ul>
          <p>
            D'où <span className="math">0 ≤ (1/2)n ≤ n + a ≤ 2n</span>. Comme{" "}
            <span className="math">b &gt; 0</span>, la fonction <span className="math">t ↦ tᵇ</span>{" "}
            est strictement croissante sur ℝ⁺, donc on peut élever à la puissance{" "}
            <span className="math">b</span> :
          </p>
          <F>(1/2)ᵇ nᵇ ≤ (n + a)ᵇ ≤ 2ᵇ nᵇ</F>
          <p>
            La définition de Θ est vérifiée avec{" "}
            <strong>c₁ = (1/2)ᵇ, c₂ = 2ᵇ et n₀ = max(1, ⌈2|a|⌉)</strong>.
          </p>
        </>
      ),
    },
    {
      id: "ex-recurrences-lineaires",
      title: "Résoudre une récurrence linéaire à coefficients constants",
      body: (
        <>
          <Pattern>
            Trouver la forme explicite ou la complexité d'une suite récurrente linéaire via le
            polynôme caractéristique (racine double, racines distinctes, ou terme constant à
            éliminer).
          </Pattern>

          <h3>Cas A : Racine double — aₙ = 2aₙ₋₁ − aₙ₋₂ (a₀ = 1, a₁ = 2)</h3>
          <ol>
            <li>
              Polynôme caractéristique : <span className="math">q(z) = z² − 2z + 1 = (z − 1)²</span>
              .
            </li>
            <li>
              Racine : <span className="math">β₁ = 1</span> de multiplicité{" "}
              <span className="math">v = 2</span>.
            </li>
            <li>
              Forme générale : <span className="math">aₙ = (c₀ + c₁ n) · 1ⁿ = c₀ + c₁ n</span>.
            </li>
            <li>
              Conditions initiales : <span className="math">a₀ = c₀ = 1</span> et{" "}
              <span className="math">a₁ = c₀ + c₁ = 2 ⇒ c₁ = 1</span>.
            </li>
            <li>
              Solution explicite : <strong>aₙ = 1 + n</strong>.
            </li>
          </ol>

          <h3>Cas B : Racines distinctes — aₙ = 2aₙ₋₁ + aₙ₋₂ (a₀ = 0, a₁ = 1)</h3>
          <ol>
            <li>
              Polynôme caractéristique : <span className="math">q(z) = z² − 2z − 1</span>.
            </li>
            <li>
              Racines (Δ = 8) : <span className="math">s₁ = 1 + √2 ≈ 2,41</span> et{" "}
              <span className="math">s₂ = 1 − √2 ≈ −0,41</span> (chacune de multiplicité 1).
            </li>
            <li>
              Forme générale : <span className="math">aₙ = c₀ s₁ⁿ + c₁ s₂ⁿ</span>.
            </li>
            <li>
              Conditions initiales : <span className="math">c₀ + c₁ = 0</span> et{" "}
              <span className="math">c₀ s₁ + c₁ s₂ = 1</span>, d'où{" "}
              <span className="math">c₀ = −c₁ = 1/(s₁ − s₂) = 1/(2√2)</span>.
            </li>
            <li>
              Solution : <strong>aₙ = ((1 + √2)ⁿ − (1 − √2)ⁿ) / (2√2) = Θ((1 + √2)ⁿ)</strong>.
            </li>
          </ol>

          <h3>Cas C : Terme constant — Fibonacci récursif fib1(n)</h3>
          <p>
            Le coût vérifie <span className="math">T(0) = 1</span>,{" "}
            <span className="math">T(1) = 2</span> et{" "}
            <span className="math">T(n) = T(n−1) + T(n−2) + 3</span> pour{" "}
            <span className="math">n &gt; 1</span>.
          </p>
          <p>
            Pour rendre l'équation homogène, on pose <strong>S(n) = T(n) + 3</strong> :
          </p>
          <F>
            S(n) = T(n) + 3 = (T(n−1) + 3) + (T(n−2) + 3) = S(n−1) + S(n−2), avec S(0) = 4, S(1) = 5
          </F>
          <p>
            Polynôme caractéristique : <span className="math">q(z) = z² − z − 1 = 0</span>, dont les
            racines sont <span className="math">z₁ = (1 + √5)/2 ≈ 1,618</span> et{" "}
            <span className="math">z₂ = (1 − √5)/2 ≈ −0,618</span>.
          </p>
          <p>
            Avec <span className="math">S(0) = 4</span> et <span className="math">S(1) = 5</span>,
            on résout <span className="math">c₁ + c₂ = 4</span> et{" "}
            <span className="math">c₁z₁ + c₂z₂ = 5</span>, ce qui donne{" "}
            <span className="math">c₁ ≈ 3,34</span> et <span className="math">c₂ ≈ 0,66</span>. Donc
            :
          </p>
          <F>T(n) = S(n) − 3 ≈ 3,34 × 1,618ⁿ + 0,66 × (−0,618)ⁿ − 3</F>
          <p>
            Quand <span className="math">n → ∞</span>, <span className="math">(−0,618)ⁿ → 0</span>{" "}
            et <span className="math">−3</span> est négligeable. Comme{" "}
            <span className="math">
              1,618 = 2<sup>log₂(1,618)</sup> ≈ 2<sup>0,694</sup>
            </span>
            , on obtient : <strong>T(n) ≈ 3,34 × 2⁰·⁶⁹⁴ⁿ = Θ(2⁰·⁶⁹⁴ⁿ)</strong>.
          </p>
          <Trap>
            <p>
              Si l'équation a un <code>+ b</code> constant (comme <code>+ 3</code>), n'applique
              jamais le polynôme caractéristique directement sur <code>T(n)</code> : passe d'abord
              par le changement <code>S(n) = T(n) + b</code> (pour une récurrence à 2 termes
              précédents) puis retranche <code>b</code> à la fin.
            </p>
          </Trap>
        </>
      ),
    },
    {
      id: "ex-maitre-substitution",
      title: "Appliquer le théorème maître ou la substitution par récurrence",
      body: (
        <>
          <Pattern>
            Justifier la complexité d'un algorithme « diviser pour régner » avec le théorème maître
            (en vérifiant les cas), ou prouver une formule fermée T(n) = … par récurrence sur k avec
            n = 2ᵏ.
          </Pattern>

          <h3>1. Par le théorème maître : recherche dichotomique</h3>
          <p>
            Équation : <span className="math">T(n) = T(n/2) + 1</span> pour{" "}
            <span className="math">n &gt; 1</span>, <span className="math">T(1) = 1</span>. Ici{" "}
            <span className="math">a = 1</span>, <span className="math">b = 2</span>,{" "}
            <span className="math">f(n) = 1</span>, et{" "}
            <span className="math">
              n<sup>log₂ 1</sup> = n⁰ = 1
            </span>
            .
          </p>
          <ul>
            <li>
              <em>Cas 1 ?</em> <span className="math">1 = O(n⁻ᵋ)</span> est faux pour tout{" "}
              <span className="math">ε &gt; 0</span> car <span className="math">n⁻ᵋ → 0</span>.
            </li>
            <li>
              <em>Cas 2 ?</em> <span className="math">f(n) = 1 = Θ(n⁰) = Θ(1)</span> :{" "}
              <strong>vrai !</strong>
            </li>
          </ul>
          <p>
            Donc <span className="math">T(n) = Θ(n⁰ · log n) = </span>
            <strong>Θ(log n)</strong>.
          </p>

          <h3>2. Par le théorème maître : tri par fusion</h3>
          <p>
            Équation : <span className="math">T(n) = 2T(n/2) + n</span> pour{" "}
            <span className="math">n &gt; 1</span>. Ici{" "}
            <span className="math">a = 2, b = 2, f(n) = n</span>, et{" "}
            <span className="math">
              n<sup>log₂ 2</sup> = n¹ = n
            </span>
            .
          </p>
          <ul>
            <li>
              <em>Cas 1 ?</em> <span className="math">n = O(n¹⁻ᵋ)</span> est faux pour{" "}
              <span className="math">ε &gt; 0</span> (car <span className="math">1 ≤ c·n⁻ᵋ</span>{" "}
              est impossible).
            </li>
            <li>
              <em>Cas 2 ?</em> <span className="math">f(n) = n = Θ(n¹)</span> :{" "}
              <strong>vrai !</strong>
            </li>
          </ul>
          <p>
            Donc <span className="math">T(n) = Θ(n · log n) = </span>
            <strong>Θ(n log n)</strong>.
          </p>

          <h3>3. Par substitution (récurrence sur k)</h3>
          <p>
            <strong>Énoncé :</strong> Soit <span className="math">T(2) = 2</span> et{" "}
            <span className="math">T(n) = 2T(n/2) + n</span> pour{" "}
            <span className="math">n = 2ᵏ (k &gt; 1)</span>. Démontrer par récurrence que{" "}
            <span className="math">T(n) = n log₂ n</span>.
          </p>
          <p>
            Posons <span className="math">P(k) : T(2ᵏ) = 2ᵏ log₂(2ᵏ)</span>.
          </p>
          <ul>
            <li>
              <strong>Cas de base (k = 1, donc n = 2) :</strong>{" "}
              <span className="math">2 log₂(2) = 2 × 1 = 2 = T(2)</span>. Donc P(1) est vraie.
            </li>
            <li>
              <strong>Hérédité (P(k) ⇒ P(k+1)) :</strong> Supposons{" "}
              <span className="math">T(2ᵏ) = 2ᵏ log₂(2ᵏ)</span>. Calculons pour{" "}
              <span className="math">n = 2ᵏ⁺¹</span> :
              <F>T(2ᵏ⁺¹) = 2 · T(2ᵏ⁺¹ / 2) + 2ᵏ⁺¹ = 2 · T(2ᵏ) + 2ᵏ⁺¹</F>
              En appliquant l'hypothèse de récurrence :
              <F>
                T(2ᵏ⁺¹) = 2 · 2ᵏ log₂(2ᵏ) + 2ᵏ⁺¹ = 2ᵏ⁺¹ (log₂(2ᵏ) + 1) = 2ᵏ⁺¹ (log₂(2ᵏ) + log₂ 2) =
                2ᵏ⁺¹ log₂(2ᵏ⁺¹)
              </F>
              Donc P(k+1) est vraie, ce qui achève la démonstration.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "ex-tas",
      title: "Vérifier et dérouler le tri par tas",
      body: (
        <>
          <Pattern>
            Vérifier la propriété de tas sur un tableau, dérouler TriTas étape par étape, démontrer
            son invariant, sa hauteur et sa borne Ω(n log n).
          </Pattern>

          <h3>1. Vérifier si une séquence est un tas-max</h3>
          <p>
            Soit <span className="math">A = ⟨23, 17, 14, 6, 13, 10, 1, 5, 7, 12⟩</span> (indices 1 à
            10).
          </p>
          <p>
            Pour <span className="math">i = 4</span>, <span className="math">A[4] = 6</span> a pour
            fils gauche <span className="math">A[8] = 5</span> et pour fils droit{" "}
            <span className="math">A[9] = 7</span>. Or <strong>6 &lt; 7</strong>, ce qui viole{" "}
            <span className="math">A[⌊i/2⌋] ≥ A[i]</span>. La séquence{" "}
            <strong>n'est pas un tas-max</strong>.
          </p>

          <h3>2. Déroulement complet de TriTas sur ⟨5, 13, 2, 25, 7, 17, 20, 8, 4⟩</h3>
          <p>
            Ici <span className="math">n = 9</span>, donc <code>Construire-Tas</code> commence à{" "}
            <span className="math">⌊9/2⌋ = 4</span> et descend jusqu'à{" "}
            <span className="math">1</span>.
          </p>
          <h4>Phase 1 : Construire-Tas</h4>
          <AnimatedHeapSort />
          <HeapBuildStepsDiagram />
          <table className="mono">
            <thead>
              <tr>
                <th>Étape</th>
                <th>Action</th>
                <th>État du tableau A[1..9]</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Initial</td>
                <td>—</td>
                <td>[5, 13, 2, 25, 7, 17, 20, 8, 4]</td>
              </tr>
              <tr>
                <td>i = 4</td>
                <td>Entasser(A, 4, 9) : 25 ≥ 8, 4 (inchangé)</td>
                <td>[5, 13, 2, 25, 7, 17, 20, 8, 4]</td>
              </tr>
              <tr>
                <td>i = 3</td>
                <td>Entasser(A, 3, 9) : fils 17, 20 → 2 ↔ 20</td>
                <td>[5, 13, 20, 25, 7, 17, 2, 8, 4]</td>
              </tr>
              <tr>
                <td>i = 2</td>
                <td>Entasser(A, 2, 9) : 13 ↔ 25 (puis 13 ≥ 8, 4)</td>
                <td>[5, 25, 20, 13, 7, 17, 2, 8, 4]</td>
              </tr>
              <tr>
                <td>i = 1</td>
                <td>Entasser(A, 1, 9) : 5 ↔ 25, puis 5 ↔ 13, puis 5 ↔ 8</td>
                <td>[25, 13, 20, 8, 7, 17, 2, 5, 4]</td>
              </tr>
            </tbody>
          </table>

          <h4>Phase 2 : Extraction et tri (for i ← 9 downto 2)</h4>
          <p>À chaque itération, on échange A[1] et A[i], puis on appelle Entasser(A, 1, i−1).</p>
          <table className="mono">
            <thead>
              <tr>
                <th>i</th>
                <th>Échange A[1] ↔ A[i]</th>
                <th>Après Entasser(A, 1, i−1)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>9</td>
                <td>25 ↔ 4 → [4, 13, 20, 8, 7, 17, 2, 5 | 25]</td>
                <td>[20, 13, 17, 8, 7, 4, 2, 5 | 25]</td>
              </tr>
              <tr>
                <td>8</td>
                <td>20 ↔ 5 → [5, 13, 17, 8, 7, 4, 2 | 20, 25]</td>
                <td>[17, 13, 5, 8, 7, 4, 2 | 20, 25]</td>
              </tr>
              <tr>
                <td>7</td>
                <td>17 ↔ 2 → [2, 13, 5, 8, 7, 4 | 17, 20, 25]</td>
                <td>[13, 8, 5, 2, 7, 4 | 17, 20, 25]</td>
              </tr>
              <tr>
                <td>6</td>
                <td>13 ↔ 4 → [4, 8, 5, 2, 7 | 13, 17, 20, 25]</td>
                <td>[8, 7, 5, 2, 4 | 13, 17, 20, 25]</td>
              </tr>
              <tr>
                <td>5</td>
                <td>8 ↔ 4 → [4, 7, 5, 2 | 8, 13, 17, 20, 25]</td>
                <td>[7, 4, 5, 2 | 8, 13, 17, 20, 25]</td>
              </tr>
              <tr>
                <td>4</td>
                <td>7 ↔ 2 → [2, 4, 5 | 7, 8, 13, 17, 20, 25]</td>
                <td>[5, 4, 2 | 7, 8, 13, 17, 20, 25]</td>
              </tr>
              <tr>
                <td>3</td>
                <td>5 ↔ 2 → [2, 4 | 5, 7, 8, 13, 17, 20, 25]</td>
                <td>[4, 2 | 5, 7, 8, 13, 17, 20, 25]</td>
              </tr>
              <tr>
                <td>2</td>
                <td>4 ↔ 2 → [2 | 4, 5, 7, 8, 13, 17, 20, 25]</td>
                <td>[2, 4, 5, 7, 8, 13, 17, 20, 25]</td>
              </tr>
            </tbody>
          </table>
          <p>
            Résultat final : <strong>⟨2, 4, 5, 7, 8, 13, 17, 20, 25⟩</strong>.
          </p>

          <h3>3. Preuve de correction par invariant</h3>
          <p>
            <strong>Invariant :</strong> Au début de chaque itération{" "}
            <span className="math">i</span> de la boucle <code>for</code>,{" "}
            <span className="math">A[1..i]</span> est un tas-max contenant les{" "}
            <span className="math">i</span> plus petits éléments de <span className="math">A</span>,
            et <span className="math">A[i+1..n]</span> contient les{" "}
            <span className="math">n − i</span> plus grands éléments triés.
          </p>
          <ul>
            <li>
              <strong>Initialisation (i = n) :</strong> <code>Construire-Tas(A)</code> garantit que{" "}
              <span className="math">A[1..n]</span> est un tas-max, et{" "}
              <span className="math">A[n+1..n]</span> est vide.
            </li>
            <li>
              <strong>Maintenance :</strong> Comme <span className="math">A[1..i]</span> est un
              tas-max, <span className="math">A[1]</span> est le plus grand des{" "}
              <span className="math">i</span> plus petits éléments (donc ≤ à tout élément de{" "}
              <span className="math">A[i+1..n]</span>). L'échange avec{" "}
              <span className="math">A[i]</span> place cet élément au bon rang, rendant{" "}
              <span className="math">A[i..n]</span> trié. Les sous-arbres gauche et droit de la
              racine étant toujours des tas, <code>Entasser(A, 1, i−1)</code> rétablit le tas-max
              sur <span className="math">A[1..i−1]</span>.
            </li>
            <li>
              <strong>Terminaison (i = 1) :</strong> <span className="math">A[2..n]</span> contient
              les <span className="math">n − 1</span> plus grands éléments triés, et{" "}
              <span className="math">A[1]</span> est le plus petit : tout{" "}
              <span className="math">A[1..n]</span> est trié.
            </li>
          </ul>

          <h3>4. Hauteur et bornes asymptotiques</h3>
          <ul>
            <li>
              <strong>Hauteur d'un tas de n éléments :</strong> Un arbre binaire presque complet de
              hauteur <span className="math">h</span> possède entre <span className="math">2ʰ</span>{" "}
              (dernier niveau avec 1 feuille) et <span className="math">2ʰ⁺¹ − 1</span> nœuds (arbre
              complet). Donc <span className="math">2ʰ ≤ n &lt; 2ʰ⁺¹</span>, d'où{" "}
              <strong>h = ⌊log₂ n⌋</strong>.
            </li>
            <li>
              <strong>Pire cas Ω(n log n) :</strong> Lors des <span className="math">n − 1</span>{" "}
              extractions, des feuilles parmi les plus petites (comme les feuilles de la seconde
              moitié) sont remontées à la racine et redescendent jusqu'en bas sur{" "}
              <span className="math">⌊log₂ i⌋</span> niveaux. Or{" "}
              <span className="math">
                Σ<sub>i=1..n</sub> log₂ i ≥ Σ<sub>i=n/2..n</sub> log₂(n/2) = (n/2) log₂(n/2) = Ω(n
                log n)
              </span>
              .
            </li>
            <li>
              <strong>Meilleur cas :</strong> Pour des éléments <em>tous distincts</em>, même si le
              tableau est déjà trié à l'envers ou à l'endroit, <code>TriTas</code> reste en{" "}
              <strong>Θ(n log n)</strong> (il ne s'adapte pas aux données ; seul le cas dégénéré où
              tous les éléments sont égaux descend en Θ(n) car <code>Entasser</code> s'arrête
              aussitôt).
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "ex-moyenne",
      title: "Calculer une complexité en moyenne pondérée",
      body: (
        <>
          <Pattern>
            Calculer l'espérance du nombre de comparaisons d'un algorithme séquentiel avec une
            probabilité d'absence et des probabilités non uniformes selon la position.
          </Pattern>
          <p>
            <strong>Énoncé :</strong> On analyse <code>RechSeq(L, X)</code> qui parcourt une liste{" "}
            <span className="math">L[1..n]</span> de gauche à droite pour chercher{" "}
            <span className="math">X</span>.
          </p>
          <pre>
            <code>{`RechSeq(L, j)
  j ← 1
  while (j ≤ n) ∧ (L[j] ≠ X) do
    j ← j + 1
  if (j > n) then j ← 0`}</code>
          </pre>
          <h3>1. Meilleur cas et pire cas</h3>
          <ul>
            <li>
              <strong>Meilleur cas :</strong> <span className="math">X = L[1]</span>. Le corps du{" "}
              <code>while</code> ne s'exécute pas (1 seule comparaison sur <code>L[1]</code>) :{" "}
              <strong>Θ(1)</strong>.
            </li>
            <li>
              <strong>Pire cas :</strong> <span className="math">X</span> est en{" "}
              <span className="math">L[n]</span> ou absent : <span className="math">n</span>{" "}
              itérations, soit <strong>Θ(n)</strong>.
            </li>
          </ul>

          <h3>2. Complexité en moyenne pondérée</h3>
          <p>
            On suppose que <span className="math">X</span> est présent dans{" "}
            <span className="math">L</span> avec probabilité <span className="math">q</span>, et
            absent avec probabilité <span className="math">1 − q</span>. Sachant que{" "}
            <span className="math">X</span> est présent, la probabilité qu'il soit en position{" "}
            <span className="math">i</span> vaut :
          </p>
          <F>
            p<sub>i</sub> = (n − i + 1) / (n(n + 1)/2)
          </F>
          <WeightedSearchBarsDiagram />
          <p>
            Si <span className="math">X</span> est en case <span className="math">i</span>,
            l'algorithme effectue <span className="math">i</span> comparaisons dans <code>L</code> ;
            s'il est absent, il en effectue <span className="math">n</span>. Donc :
          </p>
          <F>
            Moy(n) = (1 − q) · n + q · Σ<sub>i=1..n</sub> i · (n − i + 1) / (n(n + 1)/2)
          </F>
          <p>
            Calculons la somme au numérateur en utilisant Σ k = n(n+1)/2 et Σ k² = n(n+1)(2n+1)/6 :
          </p>
          <F>
            Σ<sub>i=1..n</sub> i(n + 1 − i) = (n + 1) Σ<sub>i=1..n</sub> i − Σ<sub>i=1..n</sub> i² =
            n(n + 1)² / 2 − n(n + 1)(2n + 1) / 6
          </F>
          <F>= n(n + 1) · [3(n + 1) − (2n + 1)] / 6 = n(n + 1)(n + 2) / 6</F>
          <p>En divisant par n(n + 1)/2, l'espérance conditionnelle vaut (n + 2)/3, d'où :</p>
          <F>
            <strong>Moy(n) = q · (n + 2) / 3 + (1 − q) · n</strong>
          </F>

          <h3>3. Cas où l'élément est à moitié probable (q = 1/2)</h3>
          <F>Moy(n) = ½ · (n + 2)/3 + ½ · n = (2n + 1)/3 ≈ 2n/3 = Θ(n)</F>
          <p>
            <strong>Commentaire :</strong> Même en plaçant les éléments fréquents au début de la
            liste (ce qui réduit la constante de n/2 à n/3 quand l'élément est présent, et de 3n/4 à
            2n/3 pour q = 1/2), l'ordre de grandeur reste linéaire <strong>Θ(n)</strong> à cause des
            recherches infructueuses qui parcourent toujours tout le tableau.
          </p>
        </>
      ),
    },
    {
      id: "ex-plsc",
      title: "Dérouler la table de programmation dynamique (PLSC)",
      body: (
        <>
          <Pattern>
            Remplir les tableaux c et b de LONGUEUR-PLSC, reconstruire la sous-séquence par
            backtracking, généraliser à toutes les solutions et prouver l'invariant.
          </Pattern>
          <p>
            <strong>Énoncé :</strong> Soient <span className="math">X = ⟨A, B, C, B, D, A, B⟩</span>{" "}
            (m = 7) et <span className="math">Y = ⟨B, D, C, A, B, A⟩</span> (n = 6).
          </p>

          <h3>1. Tableaux c et b produits par LONGUEUR-PLSC</h3>
          <p>
            Règle du cours : si <span className="math">xᵢ = yⱼ</span>, flèche <code>↖</code> et{" "}
            <span className="math">c[i−1, j−1] + 1</span> ; sinon si{" "}
            <span className="math">c[i−1, j] ≥ c[i, j−1]</span>, flèche <code>↑</code> et{" "}
            <span className="math">c[i−1, j]</span> ; sinon flèche <code>←</code> et{" "}
            <span className="math">c[i, j−1]</span>.
          </p>
          <table className="mono">
            <thead>
              <tr>
                <th>i \ j</th>
                <th>0</th>
                <th>1 (B)</th>
                <th>2 (D)</th>
                <th>3 (C)</th>
                <th>4 (A)</th>
                <th>5 (B)</th>
                <th>6 (A)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>0</th>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <th>1 (A)</th>
                <td>0</td>
                <td>0 ↑</td>
                <td>0 ↑</td>
                <td>0 ↑</td>
                <td>1 ↖</td>
                <td>1 ←</td>
                <td>1 ↖</td>
              </tr>
              <tr>
                <th>2 (B)</th>
                <td>0</td>
                <td className="plsc-match">1 ↖</td>
                <td className="plsc-path">1 ←</td>
                <td>1 ←</td>
                <td>1 ↑</td>
                <td>2 ↖</td>
                <td>2 ←</td>
              </tr>
              <tr>
                <th>3 (C)</th>
                <td>0</td>
                <td>1 ↑</td>
                <td>1 ↑</td>
                <td className="plsc-match">2 ↖</td>
                <td className="plsc-path">2 ←</td>
                <td>2 ↑</td>
                <td>2 ↑</td>
              </tr>
              <tr>
                <th>4 (B)</th>
                <td>0</td>
                <td>1 ↖</td>
                <td>1 ↑</td>
                <td>2 ↑</td>
                <td>2 ↑</td>
                <td className="plsc-match">3 ↖</td>
                <td>3 ←</td>
              </tr>
              <tr>
                <th>5 (D)</th>
                <td>0</td>
                <td>1 ↑</td>
                <td>2 ↖</td>
                <td>2 ↑</td>
                <td>2 ↑</td>
                <td className="plsc-path">3 ↑</td>
                <td>3 ↑</td>
              </tr>
              <tr>
                <th>6 (A)</th>
                <td>0</td>
                <td>1 ↑</td>
                <td>2 ↑</td>
                <td>2 ↑</td>
                <td>3 ↖</td>
                <td>3 ↑</td>
                <td className="plsc-match">4 ↖</td>
              </tr>
              <tr>
                <th>7 (B)</th>
                <td>0</td>
                <td>1 ↖</td>
                <td>2 ↑</td>
                <td>2 ↑</td>
                <td>3 ↑</td>
                <td>4 ↖</td>
                <td className="plsc-path">4 ↑</td>
              </tr>
            </tbody>
          </table>
          <p>
            Chemin suivi par <code>IMPRIMER-PLSC(b, X, 7, 6)</code> : (7,6) ↑ → (6,6) ↖{" "}
            <strong>[A]</strong> → (5,5) ↑ → (4,5) ↖ <strong>[B]</strong> → (3,4) ← → (3,3) ↖{" "}
            <strong>[C]</strong> → (2,2) ← → (2,1) ↖ <strong>[B]</strong> → (1,0).
          </p>
          <p>
            La longueur maximale est <code>c[7, 6] = 4</code> et la sous-séquence affichée est{" "}
            <strong>BCBA</strong>.
          </p>

          <h3>2. Produire toutes les PLSC</h3>
          <p>
            <strong>Oui.</strong> <code>LONGUEUR-PLSC</code> ne garde qu'une seule flèche (
            <code>↑</code> en priorité lorsque <span className="math">c[i−1, j] = c[i, j−1]</span>).
            Pour obtenir <em>toutes</em> les PLSC, il suffit de modifier <code>IMPRIMER-PLSC</code>{" "}
            en lisant directement le tableau <code>c</code> : quand{" "}
            <span className="math">xᵢ ≠ yⱼ</span> et{" "}
            <span className="math">c[i−1, j] = c[i, j−1]</span>, on lance récursivement les{" "}
            <strong>deux</strong> branches <span className="math">(i−1, j)</span> et{" "}
            <span className="math">(i, j−1)</span> (en dédoublonnant les résultats). Ici, on obtient
            les trois PLSC de longueur 4 : <strong>BCBA</strong>, <strong>BCAB</strong> et{" "}
            <strong>BDAB</strong>.
          </p>

          <h3>3. Invariant de la boucle principale</h3>
          <p>
            <strong>Invariant :</strong> Au début de chaque itération{" "}
            <span className="math">i</span> de la boucle externe (<code>for i ← 1 to m</code>), pour
            tout <span className="math">0 ≤ i′ &lt; i</span> et tout{" "}
            <span className="math">0 ≤ j ≤ n</span>, <span className="math">c[i′, j]</span> contient
            la longueur d'une PLSC de{" "}
            <span className="math">
              X<sub>i′</sub>
            </span>{" "}
            et{" "}
            <span className="math">
              Y<sub>j</sub>
            </span>
            .
          </p>
          <ul>
            <li>
              <strong>Initialisation (i = 1) :</strong> Seul <span className="math">i′ = 0</span>{" "}
              existe et la boucle préalable a fixé <span className="math">c[0, j] = 0</span>,
              longueur de la PLSC avec une chaîne vide.
            </li>
            <li>
              <strong>Maintenance :</strong> À l'itération <span className="math">i</span>, la
              boucle interne remplit <span className="math">c[i, 0..n]</span> de gauche à droite en
              s'appuyant sur <span className="math">c[i−1, j−1]</span>,{" "}
              <span className="math">c[i−1, j]</span> (exacts par invariant) et{" "}
              <span className="math">c[i, j−1]</span> (déjà calculé à l'étape{" "}
              <span className="math">j−1</span>). Par la récurrence de sous-structure optimale,
              chaque <span className="math">c[i, j]</span> est exact : l'invariant est préservé pour{" "}
              <span className="math">i + 1</span>.
            </li>
            <li>
              <strong>Terminaison (i = m + 1) :</strong> <span className="math">c[m, n]</span>{" "}
              contient exactement la longueur d'une PLSC de <span className="math">X</span> et{" "}
              <span className="math">Y</span>.
            </li>
          </ul>

          <h3>4. Influence du contenu des séquences</h3>
          <p>
            <strong>Non.</strong> Quel que soit le contenu de <span className="math">X</span> et{" "}
            <span className="math">Y</span> (identiques ou disjoints), les deux boucles imbriquées
            parcourent systématiquement les <span className="math">m × n</span> cases en temps O(1)
            par case. La complexité est toujours <strong>Θ(m · n)</strong>.
          </p>
        </>
      ),
    },
    {
      id: "ex-huffman",
      title: "Construire l'arbre de Huffman et comparer tas vs tableau",
      body: (
        <>
          <Pattern>
            Dérouler l'algorithme glouton de Huffman, écrire EXTRAIRE-MIN, prouver l'invariant,
            comparer HUFFMAN_SIMPLE (tableau) et HUFFMAN_TAS (tas) numériquement, et justifier
            l'optimalité.
          </Pattern>
          <p>
            <strong>Énoncé :</strong> Soient les fréquences (en milliers) :{" "}
            <code>a:45, b:13, c:12, d:16, e:9, f:5</code> (total = 100). Convention : fils gauche ={" "}
            <code>0</code>, fils droit = <code>1</code>.
          </p>

          <h3>1. Étapes de construction et encodage</h3>
          <p>
            On trie la file par fréquence croissante et on fusionne les deux plus petits nœuds à
            chaque étape :
          </p>
          <ol>
            <li>
              File initiale : <code>f(5), e(9), c(12), b(13), d(16), a(45)</code>.
            </li>
            <li>
              Fusionner <code>f(5)</code> (0) et <code>e(9)</code> (1) → <code>z₁(14)</code>. File :{" "}
              <code>c(12), b(13), z₁(14), d(16), a(45)</code>.
            </li>
            <li>
              Fusionner <code>c(12)</code> (0) et <code>b(13)</code> (1) → <code>z₂(25)</code>. File
              : <code>z₁(14), d(16), z₂(25), a(45)</code>.
            </li>
            <li>
              Fusionner <code>z₁(14)</code> (0) et <code>d(16)</code> (1) → <code>z₃(30)</code>.
              File : <code>z₂(25), z₃(30), a(45)</code>.
            </li>
            <li>
              Fusionner <code>z₂(25)</code> (0) et <code>z₃(30)</code> (1) → <code>z₄(55)</code>.
              File : <code>a(45), z₄(55)</code>.
            </li>
            <li>
              Fusionner <code>a(45)</code> (0) et <code>z₄(55)</code> (1) → racine{" "}
              <code>z₅(100)</code>.
            </li>
          </ol>
          <AnimatedHuffman />
          <HuffmanTreeDiagram />
          <table className="mono">
            <thead>
              <tr>
                <th>Caractère</th>
                <th>a</th>
                <th>c</th>
                <th>b</th>
                <th>d</th>
                <th>f</th>
                <th>e</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Fréquence (×10³)</th>
                <td>45</td>
                <td>12</td>
                <td>13</td>
                <td>16</td>
                <td>5</td>
                <td>9</td>
              </tr>
              <tr>
                <th>Code binaire</th>
                <td>0</td>
                <td>100</td>
                <td>101</td>
                <td>111</td>
                <td>1100</td>
                <td>1101</td>
              </tr>
            </tbody>
          </table>
          <Key>
            <p>
              Coût moyen = 45×1 + 12×3 + 13×3 + 16×3 + 5×4 + 9×4 = <strong>224 kbits</strong>{" "}
              (contre 300 kbits avec un code fixe à 3 bits, soit 25 % de gain). Aucun mot n'est
              préfixe d'un autre.
            </p>
          </Key>

          <h3>2. Algorithme EXTRAIRE-MIN(A)</h3>
          <pre>
            <code>{`EXTRAIRE-MIN(A)              // tas-min A de taille A.taille
  if A.taille < 1 then
    erreur "dépassement négatif du tas"
  min ← A[1]
  A[1] ← A[A.taille]
  A.taille ← A.taille − 1
  Entasser-Min(A, 1)
  return min`}</code>
          </pre>

          <h3>3. Invariant de la boucle principale</h3>
          <p>
            <strong>Invariant :</strong> Au début de l'itération <span className="math">i</span>, la
            file <span className="math">Q</span> contient <span className="math">n − i + 1</span>{" "}
            sous-arbres dont les feuilles partitionnent l'alphabet <span className="math">C</span>,
            et il existe un arbre de codage optimal pour <span className="math">C</span> qui
            contient tous ces sous-arbres.
          </p>
          <ul>
            <li>
              <strong>Initialisation (i = 1) :</strong> <span className="math">Q</span> contient les{" "}
              <span className="math">n</span> feuilles individuelles : tout arbre optimal contient
              ces <span className="math">n</span> feuilles.
            </li>
            <li>
              <strong>Maintenance :</strong> Par la propriété du choix glouton, les deux arbres de
              plus petite fréquence <span className="math">x</span> et{" "}
              <span className="math">y</span> peuvent être réunis comme frères sous un même parent{" "}
              <span className="math">z</span> dans un arbre optimal. Remplacer{" "}
              <span className="math">x</span> et <span className="math">y</span> par{" "}
              <span className="math">z</span> dans <span className="math">Q</span> préserve donc
              l'existence d'un arbre optimal contenant la forêt.
            </li>
            <li>
              <strong>Terminaison (i = n) :</strong> Il ne reste qu'un seul arbre dans{" "}
              <span className="math">Q</span>, qui est donc un arbre de codage optimal pour{" "}
              <span className="math">C</span>.
            </li>
          </ul>

          <h3>4. HUFFMAN_SIMPLE vs HUFFMAN_TAS : complexité et comparaison</h3>
          <p>
            Avec un tableau simple non trié (<code>HUFFMAN_SIMPLE</code>), chaque extraction du
            minimum parcourt tous les éléments restants en <span className="math">O(n − i)</span>.
            Sur les <span className="math">n − 1</span> itérations :
          </p>
          <F>
            T<sub>simple</sub>(n) = Σ<sub>i=1..n−1</sub> 2(n − i + 1) = Θ(n²)
          </F>
          <p>
            Avec un tas-min (<code>HUFFMAN_TAS</code>), chaque extraction/insertion coûte{" "}
            <span className="math">O(log n)</span>, soit <strong>Θ(n log₂ n)</strong> au total.
          </p>
          <table className="mono">
            <thead>
              <tr>
                <th>Taille n</th>
                <th>HUFFMAN_SIMPLE (≈ n²)</th>
                <th>HUFFMAN_TAS (≈ n log₂ n)</th>
                <th>Rapport (n / log₂ n)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>10³</td>
                <td>10⁶</td>
                <td>≈ 10⁴ (10³ × 10)</td>
                <td>≈ 100 ×</td>
              </tr>
              <tr>
                <td>10⁶</td>
                <td>10¹²</td>
                <td>≈ 2 × 10⁷ (10⁶ × 20)</td>
                <td>≈ 50 000 ×</td>
              </tr>
              <tr>
                <td>10⁹</td>
                <td>10¹⁸</td>
                <td>≈ 3 × 10¹⁰ (10⁹ × 30)</td>
                <td>≈ 3,3 × 10⁷ ×</td>
              </tr>
            </tbody>
          </table>

          <h3>5. Pourquoi Huffman est optimal</h3>
          <ul>
            <li>
              <strong>Choix glouton :</strong> Soient <span className="math">x</span> et{" "}
              <span className="math">y</span> les deux caractères de fréquences minimales. S'ils ne
              sont pas frères à profondeur maximale dans un arbre optimal{" "}
              <span className="math">T</span>, en les échangeant avec les deux feuilles les plus
              profondes <span className="math">a, b</span>, le coût change de{" "}
              <span className="math">(f(a) − f(x))·(prof(a) − prof(x)) + … ≥ 0</span> : le nouvel
              arbre reste optimal.
            </li>
            <li>
              <strong>Sous-structure optimale :</strong> En fusionnant{" "}
              <span className="math">x, y</span> en un caractère <span className="math">z</span> de
              fréquence <span className="math">f(x) + f(y)</span>, on a{" "}
              <span className="math">B(T) = B(T′) + f(x) + f(y)</span>. Un arbre optimal{" "}
              <span className="math">T′</span> sur l'alphabet réduit produit donc nécessairement un
              arbre optimal <span className="math">T</span>.
            </li>
          </ul>
        </>
      ),
    },
  ],
};
