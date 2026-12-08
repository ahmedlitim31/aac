import type { ReactNode } from "react";

import { F, Method, Trap } from "@/components/book";

export type ExerciseQuestion = {
  id: string;
  source: string;
  skill:
    | "Correction et invariant de boucle"
    | "Calculer le coût d'un algorithme"
    | "Meilleur cas, pire cas, cas moyen"
    | "Notations asymptotiques O, Ω, Θ"
    | "Résoudre une récurrence"
    | "Conception & déroulement";
  prompt: ReactNode;
  answer: ReactNode;
};

export type CourseExercise = {
  id: string;
  title: string;
  subtitle: string;
  statement?: ReactNode;
  pseudocode?: string;
  questions: ExerciseQuestion[];
};

export const courseExercises: CourseExercise[] = [
  {
    id: "exo-fibonacci",
    title: "1. Calculer les nombres de Fibonacci : fib1(n) et fib2(n)",
    subtitle: "Cours Chapitre 1.1 (1.1.1 & 1.1.2) · TD2 Exercice 2.7.2 Q2",
    statement: (
      <p>
        Soit la suite de Fibonacci (<span className="math">Fₙ</span>) définie par{" "}
        <span className="math">F₀ = 0</span>, <span className="math">F₁ = 1</span> et{" "}
        <span className="math">Fₙ = Fₙ₋₁ + Fₙ₋₂</span> si <span className="math">n &gt; 1</span> :
      </p>
    ),
    pseudocode: `fib1(n)
  if n = 0 then
    return 0
  else if n = 1 then
    return 1
  else
    return fib1(n − 1) + fib1(n − 2)
  end if

fib2(n)
  if n = 0 then
    return 0
  end if
  créer un tableau F[0..n]
  F[0] ← 0
  F[1] ← 1
  for i ← 2..n do
    F[i] ← F[i − 1] + F[i − 2]
  end for
  return F[n]`,
    questions: [
      {
        id: "fib-q1",
        source: "Cours · Chap 1.1.1",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Trois questions essentielles sont posées sur <code>fib1(n)</code> : (1) L'algorithme
            est-il correct ? (2) Combien de temps exige-t-il pour terminer, en fonction de{" "}
            <span className="math">n</span> ? (3) Peut-on l'améliorer ?
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>1. L'algorithme est-il correct ?</strong> Oui, évident : il met en œuvre
              exactement la définition récurrente de la suite de Fibonacci.
            </li>
            <li>
              <strong>2. Temps d'exécution :</strong> Soit <span className="math">T(n)</span> le
              nombre de pas dont a besoin <code>fib1(n)</code> :{" "}
              <span className="math">T(n) ≤ 2</span> pour <span className="math">n ≤ 1</span>, et{" "}
              <span className="math">T(n) = T(n − 1) + T(n − 2) + 3</span> pour{" "}
              <span className="math">n &gt; 1</span>. Solution approchée :{" "}
              <strong>Tₙ ≈ 2⁰·⁶⁹⁴ⁿ</strong> (croissance exponentielle). Pour{" "}
              <span className="math">F₂₀₀</span>, <code>fib1</code> exécute{" "}
              <span className="math">T(200) ≥ F₂₀₀ ≥ 2¹³⁸</span> pas (~
              <span className="math">2⁹²</span> s sur un ordinateur à{" "}
              <span className="math">40 × 10¹²</span> instructions/s). Avec l'hypothèse de Moore
              (doublement tous les 18 mois), on ne gagnerait qu'un rang par an.
            </li>
            <li>
              <strong>3. Peut-on l'améliorer ?</strong> Sans passer par l'amélioration des machines,
              on remarque dans la trace de <code>fib1(n)</code> que plein d'appels sont répétés : en
              stockant les calculs déjà faits dans un tableau <code>F[0..n]</code>, on obtient{" "}
              <code>fib2(n)</code>.
            </li>
          </ul>
        ),
      },
      {
        id: "fib-q2",
        source: "Cours · Chap 1.1.2",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Combien requiert l'algorithme <code>fib2(n)</code> pour calculer{" "}
            <span className="math">Fₙ</span> en fonction de <span className="math">n</span> ?
          </p>
        ),
        answer: (
          <p>
            La boucle de l'algorithme nécessite <span className="math">n − 1</span> pas de calculs.
            De ce fait, le temps d'exécution de cet algorithme est de{" "}
            <strong>nature linéaire en n</strong> (et l'algorithme reste évidemment correct car il
            suit la définition récurrente de Fibonacci). Il devient possible de calculer{" "}
            <span className="math">F₂₀₀₀₀₀</span> avec peu d'efforts.
          </p>
        ),
      },
      {
        id: "fib-q3",
        source: "TD2 · 2.7.2 Q2",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Démontrer la complexité de l'algorithme récursif de Fibonacci en utilisant le théorème «
            Récurrences linéaires à coefficients constants ».
          </p>
        ),
        answer: (
          <>
            <p>
              Pour <code>fib1(n)</code>, on a <span className="math">T(0) = 1</span>,{" "}
              <span className="math">T(1) = 2</span> et{" "}
              <span className="math">T(n) = T(n − 1) + T(n − 2) + 3</span> pour{" "}
              <span className="math">n &gt; 1</span>. On pose{" "}
              <span className="math">S(n) = T(n) + 3</span> :
            </p>
            <F>S(n) = S(n − 1) + S(n − 2), avec S(0) = 4 et S(1) = 5</F>
            <p>
              Polynôme caractéristique : <span className="math">q(z) = z² − z − 1 = 0</span>, de
              racines <span className="math">z₁ = (1 + √5)/2 ≈ 1,61</span> et{" "}
              <span className="math">z₂ = (1 − √5)/2 ≈ −0,61</span>. Avec{" "}
              <span className="math">c₁ + c₂ = 4</span> et{" "}
              <span className="math">c₁z₁ + c₂z₂ = 5</span>, on trouve{" "}
              <span className="math">c₁ ≈ 3,34</span> et <span className="math">c₂ ≈ 0,65</span> :
            </p>
            <F>T(n) = 3,34 × 1,61ⁿ + 0,65 × (−0,61)ⁿ − 3</F>
            <p>
              Quand <span className="math">n → ∞</span>,{" "}
              <span className="math">0,65 × (−0,61)ⁿ → 0</span> et <code>−3</code> sont négligeables
              devant <span className="math">3,34 × 1,61ⁿ</span>. Comme{" "}
              <span className="math">1,61 = 2ᵃ</span> avec{" "}
              <span className="math">a = log(1,61)/log(2) = 0,694</span> :
            </p>
            <F>T(n) = 3,34 × 2⁰·⁶⁹⁴ⁿ</F>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-insertion",
    title: "2. Tri par insertion (Tri-Insertion)",
    subtitle: "Cours Chapitre 1.2 (1.2.1 & 1.2.2) · Chapitre 2 (Figure 2.4)",
    pseudocode: `Tri-Insertion(A)
  for j ← 2 to longueur(A) do
    pivot ← A[j]
    {insertion de A[j] dans la suite triée A[1..j − 1]}
    i ← j − 1
    while (i > 0) ∧ (A[i] > pivot) do
      A[i + 1] ← A[i]
      i ← i − 1
    end while
    A[i + 1] ← pivot
  end for`,
    questions: [
      {
        id: "ins-q1",
        source: "Cours · Chap 1.2.1",
        skill: "Correction et invariant de boucle",
        prompt: (
          <p>
            Énoncer l'invariant de la boucle de <code>Tri-Insertion(A)</code> (Invariant 1) et
            démontrer la correction de l'algorithme en trois étapes.
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>Invariant 1 :</strong> Le sous-tableau{" "}
              <span className="math">A[1..j − 1]</span> contient tous les éléments originaux de{" "}
              <span className="math">A[1..j − 1]</span>, et dans un ordre croissant.
            </p>
            <ul>
              <li>
                <strong>Initialisation :</strong> Il est évident que{" "}
                <span className="math">A[1..1]</span> est bien trié.
              </li>
              <li>
                <strong>Maintenance :</strong> Supposons que l'algorithme est arrivé à la{" "}
                <span className="math">j</span>ième itération, d'où{" "}
                <span className="math">A[1..j − 1]</span> est trié. À la fin de la{" "}
                <span className="math">j</span>ième itération, l'algorithme aurait placé{" "}
                <code>A[j]</code> à la première case <span className="math">i + 1</span> (
                <span className="math">i &lt; j</span>) où <span className="math">A[i] ≤ A[j]</span>{" "}
                (en décalant les éléments plus grands d'une case vers la droite). Ceci fait en sorte
                que <span className="math">A[1..j]</span> soit aussi trié.
              </li>
              <li>
                <strong>Terminaison :</strong> À la fin de la boucle, on a{" "}
                <span className="math">A[1..n]</span> trié. D'où la correction de l'algorithme.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "ins-q2",
        source: "Cours · Chap 1.2.2",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Calculer le temps d'exécution <span className="math">T(n)</span> de{" "}
            <code>Tri-Insertion</code> en associant un coût <span className="math">cᵢ</span> à
            chaque ligne exécutable et en notant <span className="math">tⱼ</span> le nombre de fois
            que le test de la boucle <code>while</code> (ligne 5) est exécuté pour la valeur{" "}
            <span className="math">j</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              La ligne 1 s'exécute <span className="math">n</span> fois (coût{" "}
              <span className="math">c₁</span>) ; les lignes 2, 4 et 9 s'exécutent{" "}
              <span className="math">n − 1</span> fois (coûts{" "}
              <span className="math">c₂, c₄, c₈</span>) ; les commentaires ont un coût nul ; la
              ligne 5 s'exécute <span className="math">Σⱼ₌₂..ₙ tⱼ</span> fois et les lignes 6–7
              s'exécutent <span className="math">Σⱼ₌₂..ₙ (tⱼ − 1)</span> fois :
            </p>
            <F>
              T(n) = c₁n + c₂(n − 1) + c₄(n − 1) + c₅ Σ<sub>j=2..n</sub> tⱼ + c₆ Σ<sub>j=2..n</sub>{" "}
              (tⱼ − 1) + c₇ Σ<sub>j=2..n</sub> (tⱼ − 1) + c₈(n − 1)
            </F>
          </>
        ),
      },
      {
        id: "ins-q3",
        source: "Cours · Chap 1.2.2",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Calculer le temps d'exécution de <code>Tri-Insertion</code> dans le cas le plus
            favorable (tableau déjà trié) et dans le cas le plus défavorable (tableau trié dans
            l'ordre décroissant).
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Cas le plus favorable (tableau déjà trié) :</strong> Pour tout{" "}
              <span className="math">j = 2, 3, …, n</span>, on a{" "}
              <span className="math">tⱼ = 1</span>, donc :
              <F>T(n) = (c₁ + c₂ + c₄ + c₅ + c₈)n − (c₂ + c₄ + c₅ + c₈)</F>
              De la forme <span className="math">an + b</span>, soit <strong>O(n)</strong> (fonction
              linéaire de <span className="math">n</span>).
            </li>
            <li>
              <strong>Cas le plus défavorable (tableau trié dans l'ordre décroissant) :</strong>{" "}
              Pour <span className="math">j = 2, 3, …, n</span>, on a{" "}
              <span className="math">tⱼ = j</span>, d'où :
              <F>
                T(n) = (c₅/2 + c₆/2 + c₇/2)n² + (c₁ + c₂ + c₄ + c₅/2 − c₆/2 − c₇/2 + c₈)n − (c₂ + c₄
                + c₅ + c₈)
              </F>
              Ce coût est de la forme <span className="math">an² + bn + c</span>, donc{" "}
              <strong>O(n²)</strong>.
            </li>
          </ul>
        ),
      },
      {
        id: "ins-q4",
        source: "Cours · Chap 2 (Fig. 2.4)",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Dans la Figure 2.4 du Chapitre 2, quelle complexité asymptotique obtient-on pour{" "}
            <code>SelectionSort(A, n)</code> par rapport à <code>InsertionSort(A, n)</code> ?
          </p>
        ),
        answer: (
          <p>
            <code>SelectionSort(A, n)</code> a une complexité exacte de <strong>Θ(n²)</strong> (les
            boucles parcourent toujours toutes les itérations), alors que{" "}
            <code>InsertionSort(A, n)</code> est noté <strong>O(n²)</strong> car les lignes de sa
            boucle <code>while</code> prennent <code>O(n²)</code> au plus (et seulement{" "}
            <code>Θ(n)</code> lorsque le tableau est déjà trié).
          </p>
        ),
      },
    ],
  },
  {
    id: "exo-trisel",
    title: "3. Tri par sélection (TRISEL / Selection-Sort)",
    subtitle: "TD1 Exercice 1 (2.6.1)",
    statement: (
      <p>
        <strong>Énoncé (TD1 · 1 Algorithme de tri) :</strong> Soit un algorithme <code>TRISEL</code>{" "}
        pour trier <span className="math">n</span> nombres stockés dans un tableau{" "}
        <span className="math">A</span>. <code>TRISEL</code> commence par trouver le plus petit
        élément de <span className="math">A</span> et l'échange avec la première case de{" "}
        <span className="math">A</span>. Puis, l'algorithme trouve le second plus petit élément et
        l'échange avec la deuxième case. Et ainsi de suite avec les autres éléments.
      </p>
    ),
    questions: [
      {
        id: "sel-q1",
        source: "TD1 · Ex 1 Q1",
        skill: "Conception & déroulement",
        prompt: <p>Écrire l'algorithme en pseudo-code.</p>,
        answer: (
          <pre>
            <code>{`Algorithme Selection-Sort(A)
  n ← length(A)
  for j ← 1 to n − 1 do
    smallest ← j
    for i ← j + 1 to n do
      if A[i] < A[smallest] then
        smallest ← i
      endif
    endfor
    A[j] ⇔ A[smallest]   // Permuter A[j] et A[smallest]
  endfor`}</code>
          </pre>
        ),
      },
      {
        id: "sel-q2",
        source: "TD1 · Ex 1 Q2",
        skill: "Correction et invariant de boucle",
        prompt: <p>Exprimer l'invariant de la boucle de l'algorithme.</p>,
        answer: (
          <>
            <p>
              <strong>Invariant de la première boucle INV[j] :</strong>{" "}
              <span className="math">A[1..j − 1]</span> contient les{" "}
              <span className="math">j − 1</span> plus petits éléments par ordre croissant.
            </p>
            <ul>
              <li>
                <strong>Initialisation :</strong> À l'entrée de la boucle (avant{" "}
                <span className="math">j = 1</span>), <span className="math">A[1..0] = []</span>, le
                tableau vide, qui est trivialement trié.
              </li>
              <li>
                <strong>Maintenance :</strong> Supposons l'invariant vrai jusqu'à un certain{" "}
                <span className="math">j</span>. Après l'itération <span className="math">j</span>,
                la boucle interne a calculé le plus petit élément <code>smallest</code> dans{" "}
                <span className="math">A[j..n]</span>, puis l'a permuté avec <code>A[j]</code>, qui
                est évidemment plus grand que tous les éléments{" "}
                <span className="math">A[1..j − 1]</span>. En conséquence,{" "}
                <span className="math">A[1..j]</span> contient les <span className="math">j</span>{" "}
                plus petits éléments par ordre croissant : l'invariant reste vrai à{" "}
                <span className="math">j + 1</span>.
              </li>
              <li>
                <strong>Terminaison :</strong> À la sortie de la boucle, l'invariant est vrai, donc{" "}
                <span className="math">A[1..n − 1]</span> contient les{" "}
                <span className="math">n − 1</span> plus petits éléments par ordre croissant.
                Nécessairement, <code>A[n]</code> contient le plus grand élément. En conséquence,
                l'algorithme est correct.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "sel-q3",
        source: "TD1 · Ex 1 Q3",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Trouver le coût dans le meilleur des cas, et le pire des cas avec la notation{" "}
            <span className="math">Θ</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Quelle que soit la répartition des éléments dans le tableau, l'algorithme consomme
              toutes les itérations de la première boucle et toutes les itérations de la 2ᵉ boucle :
            </p>
            <F>C(n) = (n − 1) + (n − 2) + … + 2 + 1 = n(n − 1) / 2 = 0,5·n² − 0,5·n</F>
            <p>
              En négligeant <span className="math">0,5·n</span> devant{" "}
              <span className="math">0,5·n²</span>, on a <strong>Θ(n²)</strong> dans le meilleur et
              dans le pire des cas.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-trifusion",
    title: "4. Tri par fusion (Tri-Fusion)",
    subtitle: "Cours Chapitre 1.3.1 · TD2 2.7.1 (corrigé) & 2.7.2 Q4",
    pseudocode: `Tri-Fusion(A, p, r)
  if p < r then
    q ← ⌊(p + r) / 2⌋
    Tri-Fusion(A, p, q)
    Tri-Fusion(A, q + 1, r)
    Fusionner(A, p, q, r)
  end if`,
    questions: [
      {
        id: "fus-q1",
        source: "Cours · Chap 1.3.1",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Comment agit <code>Tri-Fusion</code> selon les trois étapes « diviser pour régner » (
            <em>Diviser</em>, <em>Régner</em>, <em>Combiner</em>) et quelle équation de récurrence
            obtient-on pour <span className="math">T(n)</span> ?
          </p>
        ),
        answer: (
          <>
            <ul>
              <li>
                <strong>Diviser :</strong> Diviser la séquence de <span className="math">n</span>{" "}
                éléments en deux sous-séquences de <span className="math">n/2</span> éléments
                (calcul du milieu <span className="math">q</span>, en temps{" "}
                <span className="math">D(n) = Θ(1)</span>).
              </li>
              <li>
                <strong>Régner :</strong> Trier les deux séquences récursivement à l'aide du tri par
                fusion, d'où <span className="math">2T(n/2)</span>.
              </li>
              <li>
                <strong>Combiner :</strong> <code>Fusionner</code> sur{" "}
                <span className="math">n</span> éléments est de la forme{" "}
                <span className="math">C(n) = an + b = Θ(n)</span>.
              </li>
            </ul>
            <F>T(n) = Θ(1) si n ≤ c ; 2T(n/2) + Θ(n) si n &gt; 1</F>
            <p>
              Ce coût est en <strong>Θ(n log(n))</strong>, nettement inférieur à celui du tri par
              insertion car <span className="math">∃n₀, ∀n &gt; n₀, n² &gt; n log(n)</span>.
            </p>
          </>
        ),
      },
      {
        id: "fus-q2",
        source: "TD2 · 2.7.2 Q4",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Démontrer la complexité de l'algorithme du tri par fusion en utilisant le théorème
            approprié.
          </p>
        ),
        answer: (
          <>
            <p>
              L'équation récurrente du <code>Tri-Fusion</code> est{" "}
              <span className="math">T(n) = 1</span> si <span className="math">n ≤ 1</span>, et{" "}
              <span className="math">T(n) = 2T(n/2) + n</span> si{" "}
              <span className="math">n &gt; 1</span>. On applique le théorème général « diviser pour
              régner » avec <span className="math">a = 2, b = 2, f(n) = n</span> :
            </p>
            <ul>
              <li>
                <strong>Cas 1 :</strong> <span className="math">n = O(n^(log₂ 2 − ε))</span>{" "}
                reviendrait à <span className="math">1 ≤ C·n⁻ᵋ</span> pour tout{" "}
                <span className="math">n &gt; n₀</span> avec <span className="math">ε &gt; 0</span>,
                impossible car <span className="math">n⁻ᵋ → 0</span>.
              </li>
              <li>
                <strong>Cas 2 :</strong> <span className="math">f(n) = Θ(n^(log₂ 2))</span> donne{" "}
                <span className="math">n = Θ(n¹) = Θ(n)</span>, trivialement vrai. D'où :
                <F>T(n) = Θ(n^(log₂ 2) log n) = Θ(n log n)</F>
              </li>
              <li>
                <strong>Cas 3 :</strong> Inutile à étudier dès lors que le cas 2 est vérifié.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "fus-q3",
        source: "TD2 · 2.7.1 (corrigé p. 5)",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Soit <span className="math">T(n) = 2</span> si <span className="math">n = 2</span>, et{" "}
            <span className="math">T(n) = 2T(n/2) + n</span> si <span className="math">n = 2ᵏ</span>{" "}
            pour <span className="math">k &gt; 1</span>. Démontrer la propriété{" "}
            <span className="math">P(k) ≡ T(n) = n log(n)</span> où{" "}
            <span className="math">n = 2ᵏ</span>.
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Cas de base P(1) :</strong> Pour <span className="math">k = 1</span> (donc{" "}
              <span className="math">n = 2</span>),{" "}
              <span className="math">n log(n) = 2 log(2) = 2·1 = 2 = T(2)</span>. Donc{" "}
              <span className="math">P(1)</span> est vraie.
            </li>
            <li>
              <strong>Cas inductif :</strong> Supposons{" "}
              <span className="math">P(k) ≡ T(2ᵏ) = 2ᵏ log(2ᵏ)</span> vraie. À{" "}
              <span className="math">k + 1</span> (<span className="math">n = 2ᵏ⁺¹</span>) :
              <F>
                T(2ᵏ⁺¹) = 2·T(2ᵏ⁺¹/2) + 2ᵏ⁺¹ = 2·T(2ᵏ) + 2ᵏ⁺¹ = 2·2ᵏ log(2ᵏ) + 2ᵏ⁺¹ = 2ᵏ⁺¹(log(2ᵏ) +
                log(2)) = 2ᵏ⁺¹ log(2ᵏ⁺¹)
              </F>
              D'où <span className="math">P(k + 1)</span> est vraie.
            </li>
          </ul>
        ),
      },
    ],
  },
  {
    id: "exo-dichotomie",
    title: "5. Recherche dichotomique (RechDichoRecur)",
    subtitle: "TD1 Exercice 2 (2.6.2) · TD2 Exercice 2.7.2 Q3",
    pseudocode: `Algorithm RechDichoRecur(A, x, L, R)
Input: Tableau A[1..n] trié par ordre croissant ; x élément à chercher dans A ;
Output: Retourner l'indice si l'élément existe, sinon -1 (n'existe pas).
  if L > R then
    return -1 ;
  end if
  m ← ⌊((L + R)/2)⌋
  if A[m] < x then
    return rechDichoRecur(A, x, m + 1, R)
  else if A[m] > x then
    return rechDichoRecur(A, x, L, m − 1)
  else
    return m
  end if`,
    questions: [
      {
        id: "dic-q1",
        source: "TD1 · Ex 2 (2.6.2)",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Démontrer que cet algorithme est de complexité <span className="math">O(log₂(n))</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Si <span className="math">L &gt; R</span>, le sous-tableau est vide (
              <span className="math">n = 0</span>) et il n'y a aucune itération :{" "}
              <span className="math">C(0) = 1</span>. À chaque appel pour{" "}
              <span className="math">n &gt; 0</span>, l'algorithme s'intéresse à la moitié du
              tableau en effectuant quelques opérations constantes :
            </p>
            <F>C(n) = 1 si n = 0 ; C(n) = C(n/2) + 1 sinon</F>
            <p>
              Vérifions que <span className="math">C(n) = log₂(n)</span> est solution en la
              remplaçant dans l'équation :
            </p>
            <F>log(n) = log(n/2) + 1 = log(n) − log(2) + 1 = log(n) − 1 + 1 ⇒ 0 = 0</F>
            <p>
              L'algorithme est donc de complexité <strong>O(log₂(n))</strong>.
            </p>
          </>
        ),
      },
      {
        id: "dic-q2",
        source: "TD2 · 2.7.2 Q3",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Démontrer la complexité de l'algorithme de la recherche dichotomique en utilisant le
            théorème approprié.
          </p>
        ),
        answer: (
          <>
            <p>
              On a <span className="math">T(n) = 1</span> si <span className="math">n ≤ 1</span>, et{" "}
              <span className="math">T(n) = T(n/2) + 1</span> si{" "}
              <span className="math">n &gt; 1</span>. On applique le théorème général « diviser pour
              régner » avec <span className="math">a = 1, b = 2, f(n) = 1</span> :
            </p>
            <ul>
              <li>
                <strong>Cas 1 :</strong>{" "}
                <span className="math">1 = O(n^(log₂ 1 − ε)) = O(n⁻ᵋ)</span> avec{" "}
                <span className="math">ε &gt; 0</span> est impossible car{" "}
                <span className="math">n⁻ᵋ</span> est décroissante et tend vers 0 quand{" "}
                <span className="math">n → ∞</span>.
              </li>
              <li>
                <strong>Cas 2 :</strong>{" "}
                <span className="math">f(n) = Θ(n^(log₂ 1)) ⇔ 1 = Θ(n⁰) ⇔ 1 = Θ(1)</span>, qui est
                trivialement vrai. D'où :<F>T(n) = Θ(n^(log₂ 1) log n) = Θ(log n)</F>
              </li>
              <li>
                <strong>Cas 3 :</strong> Inutile à étudier dès lors que le cas 2 est vérifié.
              </li>
            </ul>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-puissdyn",
    title: "6. Exponentiation rapide (PuissDyn)",
    subtitle: "Cours Chapitre 1.3.2",
    statement: (
      <p>
        Il s'agit de calculer <span className="math">xⁿ</span> pour <span className="math">x</span>{" "}
        et <span className="math">n</span> donnés, en calculant la complexité par rapport à{" "}
        <span className="math">n</span> :
      </p>
    ),
    pseudocode: `Algorithm PuissDyn(x, n)
  if (n = 0) then
    return 1
  else if n est pair then
    return PuissDyn(x × x, n/2)
  else
    return x × PuissDyn(x × x, (n − 1)/2)
  end if`,
    questions: [
      {
        id: "puis-q1",
        source: "Cours · Chap 1.3.2",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Comparer la méthode naïve pour calculer <span className="math">xⁿ</span> avec l'approche
            utilisée dans <code>PuissDyn(x, n)</code>, et donner sa complexité par rapport à{" "}
            <span className="math">n</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              La méthode naïve (multiplier <span className="math">n</span> fois <code>1</code> par{" "}
              <span className="math">x</span>) donne une <strong>complexité linéaire</strong>.
              <code>PuissDyn</code> utilise le fait que :
            </p>
            <F>x⁰ = 1 · xⁿ = (x²)ⁿ/² (si n pair) · xⁿ = x(x²)^((n−1)/2) (si n impair)</F>
            <p>
              Comme l'exposant est divisé par 2 à chaque appel récursif, la complexité de
              l'exponentiation rapide est en <strong>O(log n)</strong>.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-cherchedeux",
    title: "7. Recherche de deux éléments de somme x (ChercheDeux & RechDicho)",
    subtitle: "TD1 Exercice 3 (2.6.3)",
    statement: (
      <p>
        <strong>Énoncé (TD1 · 3 Algorithme de recherche) :</strong> Soit le problème de la recherche
        de deux éléments entiers dans un tableau à <span className="math">n</span> éléments entiers,
        tels que la somme de ces deux éléments soit égale à un nombre entier donné{" "}
        <span className="math">x</span>.
      </p>
    ),
    pseudocode: `Algorithm RechDicho(A, x)
Input: Tableau A[1..n] ; x élément à chercher dans A ;
Output: Retourner l'indice si l'élément existe, sinon -1 (n'existe pas).
  L ← 0
  R ← n − 1
  while L ≤ R do
    m ← ⌊((L + R)/2)⌋
    if A[m] < x then
      L ← m + 1
    else if A[m] > x then
      R ← m − 1
    else
      return m
    end if
  end while
  return -1`,
    questions: [
      {
        id: "cd-q1",
        source: "TD1 · Ex 3 (2.6.3)",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Décrire un algorithme en <span className="math">Θ(n log(n))</span> résolvant ce problème
            (N.B. / Exploiter le tri par fusion).
          </p>
        ),
        answer: (
          <>
            <p>
              Il suffit de trier le tableau par ordre croissant avec le tri par fusion (en{" "}
              <span className="math">O(n log(n))</span>), puis de boucler sur tous les éléments{" "}
              <span className="math">y = A[i]</span> du tableau et de chercher s'il existe un
              élément <span className="math">x − y</span> par recherche dichotomique :
            </p>
            <pre>
              <code>{`Algorithme ChercheDeux(A[1..n], x)
  Trier A par ordre croissant avec l'algorithme de tri fusion qui est en O(n log(n))
  for i = 1 .. n do
    y = A[i]
    Recherche dichotomique en O(log(n)) de x − y dans le tableau A, en obtenant l'indice j
    if (j > −1) alors
      return (i, j)
    endif
  endfor
  return (−1, −1)  % la paire (i, j) n'existe pas.`}</code>
            </pre>
            <Trap>
              <p>
                Si <span className="math">x = 2·A[i]</span>, veiller à exclure l'indice{" "}
                <code>i</code> (par exemple en vérifiant <code>j ≠ i</code> ou en cherchant dans{" "}
                <code>A[i+1..n]</code>) pour éviter d'utiliser deux fois le même élément.
              </p>
            </Trap>
          </>
        ),
      },
      {
        id: "cd-q2",
        source: "TD1 · Ex 3 (corrigé p. 4)",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Pourquoi la complexité de cet algorithme est <span className="math">O(n log(n))</span> ?
          </p>
        ),
        answer: (
          <p>
            Parce que le tri fusion coûte <span className="math">O(n log(n))</span>, puis la boucle
            itère <span className="math">n</span> fois en appelant à chaque tour la recherche
            dichotomique qui est en <span className="math">O(log(n))</span>, d'où au total{" "}
            <strong>O(n log(n))</strong>.
          </p>
        ),
      },
    ],
  },
  {
    id: "exo-landau-recurrences",
    title: "8. Grandeurs des fonctions (O, Ω, Θ) et récurrences linéaires",
    subtitle: "Cours Chapitre 2.2 (Fig. 2.4) · TD2 Exercices 2.7.1 & 2.7.2 Q1",
    questions: [
      {
        id: "lan-q1",
        source: "TD2 · 2.7.1 Q1",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Exprimer <span className="math">n³/1000 − 100n² − 100n + 3</span> avec la notation{" "}
            <span className="math">Θ</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Il suffit de négliger les termes dominés et les constantes. On sait que{" "}
              <span className="math">100·n² = O(n³)</span>,{" "}
              <span className="math">100·n = O(n³)</span> et <span className="math">3 = O(n³)</span>{" "}
              car :
            </p>
            <F>
              lim<sub>n→∞</sub>(n²/n³) = 0, lim<sub>n→∞</sub>(n/n³) = 0, lim<sub>n→∞</sub>
              (constante/n³) = 0
            </F>
            <p>
              On a donc <span className="math">n³/1000 − 100·n² − 100·n + 3 = Θ(n³/1000)</span>,
              puis en négligeant la constante : <strong>Θ(n³)</strong>.
            </p>
          </>
        ),
      },
      {
        id: "lan-q2",
        source: "TD2 · 2.7.1 Q2",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Les deux identités <span className="math">2ⁿ⁺¹ = O(2ⁿ)</span> et{" "}
            <span className="math">2²ⁿ = O(2ⁿ)</span>, sont-elles correctes ?
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>2ⁿ⁺¹ = O(2ⁿ) est correcte :</strong> comme{" "}
              <span className="math">2ⁿ⁺¹ = 2·2ⁿ</span> pour tout <span className="math">n</span>,
              la définition <span className="math">0 ≤ 2ⁿ⁺¹ ≤ c·2ⁿ</span> est satisfaite pour{" "}
              <span className="math">n ≥ n₀</span> avec <span className="math">c = 2</span> et{" "}
              <span className="math">n₀ = 1</span>.
            </li>
            <li>
              <strong>2²ⁿ = O(2ⁿ) est incorrecte :</strong> s'il existait{" "}
              <span className="math">c, n₀ &gt; 0</span> tels que{" "}
              <span className="math">0 ≤ 2²ⁿ ≤ c·2ⁿ</span> pour tout{" "}
              <span className="math">n ≥ n₀</span>, alors{" "}
              <span className="math">2²ⁿ = 2ⁿ·2ⁿ ≤ c·2ⁿ ⇒ 2ⁿ ≤ c</span>, ce qui est impossible car
              aucune constante ne majore tous les <span className="math">2ⁿ</span>.
            </li>
          </ul>
        ),
      },
      {
        id: "lan-q3",
        source: "TD2 · 2.7.1 Q3",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Démontrer que pour tout <span className="math">a, b</span> réels, où{" "}
            <span className="math">b &gt; 0</span> que{" "}
            <span className="math">(n + a)ᵇ = Θ(nᵇ)</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Pour <span className="math">|a| ≤ n</span>, on a{" "}
              <span className="math">n + a ≤ n + |a| ≤ 2n</span>. Pour{" "}
              <span className="math">|a| ≤ ½n</span>, on a{" "}
              <span className="math">n + a ≥ n − |a| ≥ ½n</span>. Donc pour{" "}
              <span className="math">n ≥ 2|a|</span> :
            </p>
            <F>0 ≤ ½n ≤ n + a ≤ 2n</F>
            <p>
              Puisque <span className="math">b &gt; 0</span>, en élevant à la puissance{" "}
              <span className="math">b</span> :
            </p>
            <F>0 ≤ (½)ᵇ · nᵇ ≤ (n + a)ᵇ ≤ 2ᵇ · nᵇ</F>
            <p>
              Les constantes <strong>c₁ = (1/2)ᵇ, c₂ = 2ᵇ et n₀ = 2|a|</strong> satisfont la
              définition de <span className="math">Θ(nᵇ)</span>.
            </p>
          </>
        ),
      },
      {
        id: "lan-q4",
        source: "Cours · Chap 2.2 (Fig. 2.4)",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Pour <span className="math">f(n) = 3n² − 100n + 6</span>, justifier les 9 relations de
            la Figure 2.4 avec <span className="math">O, Ω, Θ</span> par rapport à{" "}
            <span className="math">n², n³</span> et <span className="math">n</span>.
          </p>
        ),
        answer: (
          <ul>
            <li>
              <span className="math">3n² − 100n + 6 = O(n²)</span> (
              <span className="math">c = 3</span>
              ), <span className="math">= O(n³)</span> (
              <span className="math">c = 1, n &gt; 3</span>
              ), <span className="math">≠ O(n)</span> (car pour tout <span className="math">c</span>
              , <span className="math">c·n &lt; 3n²</span> quand{" "}
              <span className="math">n &gt; c</span>
              ).
            </li>
            <li>
              <span className="math">3n² − 100n + 6 = Ω(n²)</span> (
              <span className="math">c = 2, n &gt; 100</span>),{" "}
              <span className="math">≠ Ω(n³)</span> (<span className="math">c = 3, n &gt; 3</span>),{" "}
              <span className="math">= Ω(n)</span> (pour tout <span className="math">c</span>,{" "}
              <span className="math">c·n &lt; 3n² − 100n + 6</span> quand{" "}
              <span className="math">n &gt; 100c</span>).
            </li>
            <li>
              <span className="math">3n² − 100n + 6 = Θ(n²)</span> (car{" "}
              <span className="math">O</span> et <span className="math">Ω</span> s'appliquent),{" "}
              <span className="math">≠ Θ(n³)</span> (seul <span className="math">O</span>{" "}
              s'applique), <span className="math">≠ Θ(n)</span> (seul{" "}
              <span className="math">Ω</span> s'applique).
            </li>
          </ul>
        ),
      },
      {
        id: "lan-q5",
        source: "TD2 · 2.7.2 Q1",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Résoudre la récurrence <span className="math">aₙ = 2aₙ₋₁ − aₙ₋₂</span> pour{" "}
            <span className="math">n ≥ 2</span> avec <span className="math">a₀ = 1</span> et{" "}
            <span className="math">a₁ = 2</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Polynôme caractéristique : <span className="math">q(z) = z² − 2z + 1</span>, soit{" "}
              <span className="math">(z − 1)² = 0</span> (racine{" "}
              <span className="math">β₁ = 1</span> de multiplicité 2). La solution générale est :
            </p>
            <F>aₙ = c₀·1ⁿ + c₁·n·1ⁿ = c₀ + c₁·n</F>
            <p>
              Avec les conditions initiales <span className="math">c₀ = 1</span> et{" "}
              <span className="math">c₀ + c₁ = 2</span>, on obtient <strong>aₙ = 1 + n</strong>.
            </p>
          </>
        ),
      },
      {
        id: "lan-q6",
        source: "TD2 · 2.7.2 (corrigé p. 13)",
        skill: "Résoudre une récurrence",
        prompt: (
          <p>
            Résoudre l'équation récurrente <span className="math">aₙ = 2aₙ₋₁ + aₙ₋₂</span> avec{" "}
            <span className="math">a₀ = 0</span> et <span className="math">a₁ = 1</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Polynôme caractéristique : <span className="math">q(z) = z² − 2z − 1 = 0</span>, de
              racines distinctes <span className="math">s₁ = 1 + √2 ≈ 2,41</span> et{" "}
              <span className="math">s₂ = 1 − √2 ≈ −0,41</span>. Forme générale :
            </p>
            <F>aₙ = c₀·s₁ⁿ + c₁·s₂ⁿ</F>
            <p>
              Avec <span className="math">c₀ + c₁ = 0</span> et{" "}
              <span className="math">s₁c₀ + s₂c₁ = 1</span>, on a{" "}
              <span className="math">c₁ = 1/(s₂ − s₁)</span> et{" "}
              <span className="math">c₀ = −1/(s₂ − s₁) = 1/(s₁ − s₂)</span>, soit :
            </p>
            <F>aₙ = ((1 + √2)ⁿ − (1 − √2)ⁿ) / (2√2)</F>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-rechseq",
    title: "9. Recherche linéaire : complexité en moyenne (RechSeq)",
    subtitle: "TD2 Exercice 2.7.4",
    statement: (
      <p>
        On cherche à déterminer la complexité en moyenne de l'algorithme <code>RechSeq</code> de
        recherche séquentielle d'un élément dans une liste.
      </p>
    ),
    pseudocode: `Algorithm 19 RechSeq(L, j)
Input: L une liste à n éléments
Output: Recherche la place j d'un élément X dans une liste L. Si X n'est pas dans la liste, j est mis à zéro.
  j ← 1
  while (j ≤ n) ∧ (L[j] ≠ X) do
    j ← j + 1
  end while
  if (j > n) then
    j ← 0
  end if`,
    questions: [
      {
        id: "seq-q1",
        source: "TD2 · 2.7.4 Q1",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Déterminer la complexité de <code>RechSeq</code> dans le meilleur et dans le pire des
            cas ?
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Meilleur cas :</strong> <span className="math">X</span> est dans la première
              case (<span className="math">L[1] = X</span>) : <strong>1 comparaison = Θ(1)</strong>.
            </li>
            <li>
              <strong>Pire cas :</strong> <span className="math">X</span> est dans la dernière case
              (<span className="math">L[n] = X</span>) ou est absent de la liste{" "}
              <span className="math">L</span> : <strong>n comparaisons = Θ(n)</strong>.
            </li>
          </ul>
        ),
      },
      {
        id: "seq-q2",
        source: "TD2 · 2.7.4 Q2",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Supposons que <span className="math">q</span> est la probabilité que{" "}
            <span className="math">X</span> soit dans le tableau. Si l'élément{" "}
            <span className="math">X</span> est dans le tableau, sa probabilité qu'il soit dans la
            case <span className="math">i</span> est de{" "}
            <span className="math">(n − i + 1) / (n(n + 1)/2)</span>, où il est plus probable que{" "}
            <span className="math">X</span> soit au début. Calculer la complexité moyenne ? (N.B. :{" "}
            <span className="math">Σₖ₌₁..ₙ k² = n(n + 1)(2n + 1)/6</span>)
          </p>
        ),
        answer: (
          <>
            <p>
              Si <span className="math">X</span> est en case <span className="math">i</span> (avec
              probabilité <span className="math">q · (n − i + 1) / (n(n + 1)/2)</span>), on effectue{" "}
              <span className="math">i</span> comparaisons ; s'il est absent (probabilité{" "}
              <span className="math">1 − q</span>), on effectue <span className="math">n</span>{" "}
              comparaisons :
            </p>
            <F>
              Moy(n) = (1 − q)·n + q · Σ<sub>i=1..n</sub> i · (n − i + 1) / (n(n + 1)/2)
            </F>
            <p>Or :</p>
            <F>
              Σ<sub>i=1..n</sub> i(n + 1 − i) = (n + 1)·n(n + 1)/2 − n(n + 1)(2n + 1)/6 = n(n + 1)(n
              + 2) / 6
            </F>
            <p>
              En divisant par <span className="math">n(n + 1)/2</span>, on obtient :
            </p>
            <F>Moy(n) = q · (n + 2) / 3 + (1 − q) · n</F>
          </>
        ),
      },
      {
        id: "seq-q3",
        source: "TD2 · 2.7.4 Q3",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Commenter la complexité en moyenne si l'élément est à moitié probable qu'il soit dans le
            tableau ?
          </p>
        ),
        answer: (
          <>
            <p>
              Pour <span className="math">q = 1/2</span> :
            </p>
            <F>Moy(n) = ½ · (n + 2)/3 + ½ · n = (2n + 1) / 3 ≈ (2/3)n = Θ(n)</F>
            <p>
              Même si le fait que <span className="math">X</span> soit plus probable au début réduit
              le facteur multiplicatif (<span className="math">n/3</span> au lieu de{" "}
              <span className="math">n/2</span> en cas de succès, et{" "}
              <span className="math">2n/3</span> au lieu de <span className="math">3n/4</span> pour{" "}
              <span className="math">q = 1/2</span>
              ), la complexité en moyenne reste asymptotiquement linéaire <strong>Θ(n)</strong> à
              cause du terme <span className="math">(1 − q)·n</span>.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-tas",
    title: "10. Tas et TriTas",
    subtitle: "TD2 Exercice 2.7.3 (Q1 à Q6)",
    questions: [
      {
        id: "tas-q1",
        source: "TD2 · 2.7.3 Q1",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Montrer qu'un tas de <span className="math">n</span> éléments a une hauteur{" "}
            <span className="math">log n</span>.
          </p>
        ),
        answer: (
          <p>
            Un tas de <span className="math">n</span> éléments est un arbre binaire presque complet.
            S'il est de hauteur <span className="math">h</span>, tous les niveaux de{" "}
            <span className="math">0</span> à <span className="math">h − 1</span> sont pleins (soit{" "}
            <span className="math">2ʰ − 1</span> nœuds) et le dernier niveau contient au moins 1
            nœud et au plus <span className="math">2ʰ</span> nœuds :
            <F>2ʰ ≤ n ≤ 2ʰ⁺¹ − 1 &lt; 2ʰ⁺¹ ⇒ h ≤ log₂ n &lt; h + 1 ⇒ h = ⌊log₂ n⌋</F>
          </p>
        ),
      },
      {
        id: "tas-q2",
        source: "TD2 · 2.7.3 Q2",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Montrer si la séquence{" "}
            <span className="math">&lt;23, 17, 14, 6, 13, 10, 1, 5, 7, 12&gt;</span> est un tas ou
            non.
          </p>
        ),
        answer: (
          <p>
            Non, ce n'est <strong>pas un tas</strong>, car la case{" "}
            <span className="math">A[4] = 6</span> ne respecte pas la propriété du tas :{" "}
            <span className="math">A[4]</span> n'est pas supérieur ou égal à son fils droit{" "}
            <span className="math">A[9] = 7</span> (<code>6 non ≥ 7</code>).
          </p>
        ),
      },
      {
        id: "tas-q3",
        source: "TD2 · 2.7.3 Q3",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Illustrer le déroulement de l'algorithme de <code>TriTas</code> sur le tableau{" "}
            <span className="math">&lt;5, 13, 2, 25, 7, 17, 20, 8, 4&gt;</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>Étape 1 — Construire tas (Entasser de A[4] à A[1]) :</strong>
            </p>
            <ul>
              <li>
                <code>Entasser A[4]</code> : <code>25 ≥ 8, 4</code> → inchangé.
              </li>
              <li>
                <code>Entasser A[3]</code> : <code>2</code> permuté avec <code>20</code> →{" "}
                <code>[5, 13, 20, 25, 7, 17, 2, 8, 4]</code>.
              </li>
              <li>
                <code>Entasser A[2]</code> : <code>13</code> permuté avec <code>25</code> →{" "}
                <code>[5, 25, 20, 13, 7, 17, 2, 8, 4]</code>.
              </li>
              <li>
                <code>Entasser A[1]</code> : <code>5</code> descend via <code>25</code>,{" "}
                <code>13</code>, <code>8</code> → <strong>[25, 13, 20, 8, 7, 17, 2, 5, 4]</strong>.
              </li>
            </ul>
            <p>
              <strong>
                Étape 2 — Détachement (permutation A[1] ↔ A[taille] puis Entasser A[1]) :
              </strong>
            </p>
            <ul>
              <li>
                <code>taille = 9 → 8</code> : <code>25 = A[9]</code>, entasser →{" "}
                <code>[20, 13, 17, 8, 7, 4, 2, 5]</code>.
              </li>
              <li>
                <code>taille = 8 → 7</code> : <code>20 = A[8]</code>, entasser →{" "}
                <code>[17, 13, 5, 8, 7, 4, 2]</code>.
              </li>
              <li>
                <code>taille = 7 → 6</code> : <code>17 = A[7]</code>, entasser →{" "}
                <code>[13, 8, 5, 2, 7, 4]</code>.
              </li>
              <li>
                <code>taille = 6 → 5</code> : <code>13 = A[6]</code>, entasser →{" "}
                <code>[8, 7, 5, 2, 4]</code>.
              </li>
              <li>
                <code>taille = 5 → 4</code> : <code>8 = A[5]</code>, entasser →{" "}
                <code>[7, 4, 5, 2]</code>.
              </li>
              <li>
                <code>taille = 4 → 3</code> : <code>7 = A[4]</code>, entasser →{" "}
                <code>[5, 4, 2]</code>.
              </li>
              <li>
                <code>taille = 3 → 2</code> : <code>5 = A[3]</code>, entasser → <code>[4, 2]</code>.
              </li>
              <li>
                <code>taille = 2 → 1</code> : <code>4 = A[2]</code>, reste <code>[2]</code> →
                tableau trié <strong>&lt;2, 4, 5, 7, 8, 13, 17, 20, 25&gt;</strong>.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "tas-q4",
        source: "TD2 · 2.7.3 Q4",
        skill: "Correction et invariant de boucle",
        prompt: (
          <p>
            Démontrer la correction de l'algorithme <code>TriTas</code> avec l'invariant suivant :{" "}
            <em>
              Au début de chaque itération de la boucle <code>for</code>, le sous-tableau{" "}
              <span className="math">A[1..i]</span> est un tas, contenant les{" "}
              <span className="math">i</span> plus petits éléments du tableau{" "}
              <span className="math">A[1..n]</span>. Le sous-tableau{" "}
              <span className="math">A[i+1..n]</span> contient les{" "}
              <span className="math">n − i</span> plus grands éléments de{" "}
              <span className="math">A[1..n]</span> triés.
            </em>
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Initialisation (i = n) :</strong> Juste avant la première itération,{" "}
              <code>Construire-Tas(A)</code> fait de <span className="math">A[1..n]</span> un
              tas-max contenant les <span className="math">n</span> éléments de{" "}
              <span className="math">A</span>, et <span className="math">A[n+1..n]</span> est vide
              (0 élément trié).
            </li>
            <li>
              <strong>Maintenance :</strong> Par invariant, <span className="math">A[1]</span> est
              le maximum de <span className="math">A[1..i]</span>, donc il est inférieur ou égal à
              tous les éléments de <span className="math">A[i+1..n]</span>. Après l'échange avec{" "}
              <span className="math">A[i]</span>, le sous-tableau{" "}
              <span className="math">A[i..n]</span> contient les{" "}
              <span className="math">n − i + 1</span> plus grands éléments triés ; ensuite{" "}
              <code>Entasser(A, 1, i − 1)</code> rétablit la propriété de tas sur{" "}
              <span className="math">A[1..i−1]</span> pour l'itération{" "}
              <span className="math">i − 1</span>.
            </li>
            <li>
              <strong>Terminaison (i = 1) :</strong> À la sortie de la boucle,{" "}
              <span className="math">A[2..n]</span> contient les <span className="math">n − 1</span>{" "}
              plus grands éléments triés et <span className="math">A[1]</span> est le plus petit
              élément : tout le tableau <span className="math">A[1..n]</span> est trié.
            </li>
          </ul>
        ),
      },
      {
        id: "tas-q5",
        source: "TD2 · 2.7.3 Q5",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Quelle est la complexité dans le meilleur des cas du <code>TriTas</code> ?
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Si tous les éléments sont distincts :</strong> Même sur un tableau déjà trié,{" "}
              <code>Construire-Tas</code> place les grandes valeurs vers la racine et les plus
              petites aux feuilles ; lors des <span className="math">n − 1</span> détachements, les
              feuilles ramenées en <span className="math">A[1]</span> doivent redescendre jusqu'au
              bas du tas, donc <strong>Θ(n log n)</strong>.
            </li>
            <li>
              <strong>Cas particulier où tous les éléments sont égaux :</strong> Chaque appel à{" "}
              <code>Entasser</code> s'arrête en temps constant <span className="math">O(1)</span>,
              ce qui donne <strong>Θ(n)</strong>.
            </li>
          </ul>
        ),
      },
      {
        id: "tas-q6",
        source: "TD2 · 2.7.3 Q6",
        skill: "Notations asymptotiques O, Ω, Θ",
        prompt: (
          <p>
            Démontrer que la complexité du <code>TriTas</code> dans le pire des cas est{" "}
            <span className="math">Ω(n log n)</span>.
          </p>
        ),
        answer: (
          <>
            <p>
              Lors des <span className="math">n − 1</span> extractions, au moins les{" "}
              <span className="math">n/2</span> éléments initialement dans la seconde moitié (les
              plus petits, près des feuilles) passent par la racine et redescendent sur une
              profondeur d'au moins <span className="math">⌊log₂(n/2)⌋</span> :
            </p>
            <F>
              T_pire(n) ≥ Σ<sub>i=⌈n/2⌉..n</sub> Ω(log₂ i) ≥ (n/2) · Ω(log₂(n/2)) = Ω(n log n)
            </F>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-rapide",
    title: "11. Tri rapide",
    subtitle: "TD2 Exercice 2.7.3 (Q7 & Q8)",
    questions: [
      {
        id: "rap-q1",
        source: "TD2 · 2.7.3 Q7",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>Quelle est la complexité du tri rapide dans le meilleur et dans le pire des cas ?</p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Meilleur cas :</strong> Chaque partition divise le tableau en deux
              sous-tableaux de taille équilibrée (<span className="math">n/2</span>), d'où{" "}
              <span className="math">T(n) = 2T(n/2) + Θ(n) = </span>
              <strong>Θ(n log n)</strong>.
            </li>
            <li>
              <strong>Pire cas :</strong> Le partitionnement est totalement déséquilibré (tailles{" "}
              <span className="math">n − 1</span> et <span className="math">0</span>, par exemple
              sur un tableau déjà trié ou trié à l'envers), d'où{" "}
              <span className="math">T(n) = T(n − 1) + Θ(n) = </span>
              <strong>Θ(n²)</strong>.
            </li>
          </ul>
        ),
      },
      {
        id: "rap-q2",
        source: "TD2 · 2.7.3 Q8 (mini-projet)",
        skill: "Résoudre une récurrence",
        prompt: <p>Détailler la preuve de la complexité du tri rapide en moyenne (mini-projet).</p>,
        answer: (
          <>
            <p>
              En supposant chaque rang <span className="math">q ∈ {"{0..n−1}"}</span> équiprobable
              avec probabilité <span className="math">1/n</span> pour le pivot et un coût{" "}
              <span className="math">c·n</span> pour la partition :
            </p>
            <F>
              Moy(n) = (1/n) · Σ<sub>q=0..n−1</sub> [Moy(q) + Moy(n − 1 − q)] + c·n = (2/n) · Σ
              <sub>k=0..n−1</sub> Moy(k) + c·n
            </F>
            <p>
              En multipliant par <span className="math">n</span> et en soustrayant la relation au
              rang <span className="math">n − 1</span> :
            </p>
            <F>n·Moy(n) = (n + 1)·Moy(n − 1) + 2c·n − c</F>
            <p>
              En divisant par <span className="math">n(n + 1)</span> et en sommant de{" "}
              <span className="math">k = 1</span> à <span className="math">n</span> :
            </p>
            <F>
              Moy(n) / (n + 1) ≤ 2c · Σ<sub>k=1..n</sub> 1/(k + 1) ≤ 2c · Hₙ ≈ 2c · ln n ⇒ Moy(n) =
              Θ(n log n)
            </F>
          </>
        ),
      },
    ],
  },
  {
    id: "exo-plsc",
    title: "12. Recherche de la plus longue sous-séquence commune (LONGUEUR-PLSC)",
    subtitle: "Sujet type du test écrit · Exercice 1 (Q1 à Q4)",
    statement: (
      <p>
        <strong>Énoncé (Test · Exercice 1) :</strong> Soient les deux séquences{" "}
        <span className="math">X = &lt;A, B, C, B, D, A, B&gt;</span> et{" "}
        <span className="math">Y = &lt;B, D, C, A, B, A&gt;</span>.
      </p>
    ),
    pseudocode: `LONGUEUR-PLSC(X, Y)
  for i ← 0 to m do c[i, 0] ← 0
  for j ← 0 to n do c[0, j] ← 0
  for i ← 1 to m do
    for j ← 1 to n do
      if x_i = y_j then
        c[i, j] ← c[i − 1, j − 1] + 1 ; b[i, j] ← "↖"
      else if c[i − 1, j] ≥ c[i, j − 1] then
        c[i, j] ← c[i − 1, j] ; b[i, j] ← "↑"
      else
        c[i, j] ← c[i, j − 1] ; b[i, j] ← "←"
  return c, b`,
    questions: [
      {
        id: "plsc-q1",
        source: "Test · Ex 1 Q1 (5P)",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Dérouler l'algorithme <code>LONGUEUR-PLSC</code> de recherche de la plus longue
            sous-séquence commune, en explicitant les tableaux produits par l'algorithme{" "}
            <code>LONGUEUR-PLSC</code>.
          </p>
        ),
        answer: (
          <>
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
                  <td>1 ↖</td>
                  <td>1 ←</td>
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
                  <td>2 ↖</td>
                  <td>2 ←</td>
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
                  <td>3 ↖</td>
                  <td>3 ←</td>
                </tr>
                <tr>
                  <th>5 (D)</th>
                  <td>0</td>
                  <td>1 ↑</td>
                  <td>2 ↖</td>
                  <td>2 ↑</td>
                  <td>2 ↑</td>
                  <td>3 ↑</td>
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
                  <td>4 ↖</td>
                </tr>
                <tr>
                  <th>7 (B)</th>
                  <td>0</td>
                  <td>1 ↖</td>
                  <td>2 ↑</td>
                  <td>2 ↑</td>
                  <td>3 ↑</td>
                  <td>4 ↖</td>
                  <td>4 ↑</td>
                </tr>
              </tbody>
            </table>
            <p>
              La longueur maximale est <code>c[7, 6] = 4</code> et le chemin de flèches depuis{" "}
              <code>(7, 6)</code> donne la PLSC <strong>BCBA</strong>.
            </p>
          </>
        ),
      },
      {
        id: "plsc-q2",
        source: "Test · Ex 1 Q2",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Peut-on améliorer l'algorithme <code>IMPRIMER-PLSC</code> pour produire toutes les plus
            longues sous-séquences communes ?
          </p>
        ),
        answer: (
          <p>
            <strong>Oui.</strong> Lorsqu'il y a égalité{" "}
            <span className="math">c[i − 1, j] = c[i, j − 1]</span> (avec{" "}
            <span className="math">xᵢ ≠ yⱼ</span>), <code>LONGUEUR-PLSC</code> ne retient qu'une
            seule flèche (<code>↑</code>). En lisant directement le tableau <code>c</code> dans{" "}
            <code>IMPRIMER-PLSC</code> et en explorant récursivement les deux directions{" "}
            <span className="math">(i − 1, j)</span> et <span className="math">(i, j − 1)</span> en
            cas d'égalité (puis en éliminant les doublons), on obtient toutes les PLSC (ici{" "}
            <strong>BCBA</strong>, <strong>BCAB</strong> et <strong>BDAB</strong>).
          </p>
        ),
      },
      {
        id: "plsc-q3",
        source: "Test · Ex 1 Q3",
        skill: "Correction et invariant de boucle",
        prompt: (
          <p>
            Proposer un invariant à la boucle principale de l'algorithme <code>LONGUEUR-PLSC</code>,
            puis démontrer qu'il est correct.
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>Invariant :</strong> Au début de chaque itération{" "}
              <span className="math">i</span> (<span className="math">1 ≤ i ≤ m + 1</span>) de la
              boucle externe, pour tout <span className="math">0 ≤ i′ &lt; i</span> et tout{" "}
              <span className="math">0 ≤ j ≤ n</span>, <span className="math">c[i′, j]</span>{" "}
              contient la longueur d'une PLSC de <span className="math">X[1..i′]</span> et{" "}
              <span className="math">Y[1..j]</span>.
            </p>
            <ul>
              <li>
                <strong>Initialisation (i = 1) :</strong> Seul <span className="math">i′ = 0</span>{" "}
                est concerné, et la boucle d'initialisation a posé{" "}
                <span className="math">c[0, j] = 0</span> pour tout{" "}
                <span className="math">0 ≤ j ≤ n</span>, ce qui est exact car{" "}
                <span className="math">X[1..0]</span> est vide.
              </li>
              <li>
                <strong>Maintenance :</strong> À l'itération <span className="math">i</span>,{" "}
                <span className="math">c[i, 0] = 0</span> est déjà initialisé. La boucle interne
                calcule <span className="math">c[i, j]</span> pour{" "}
                <span className="math">j = 1..n</span> à partir de{" "}
                <span className="math">c[i − 1, j − 1]</span>,{" "}
                <span className="math">c[i − 1, j]</span> (exacts par hypothèse d'invariant) et{" "}
                <span className="math">c[i, j − 1]</span> (calculé au pas précédent), selon la
                relation de récurrence optimale de la PLSC. L'invariant est donc vérifié pour{" "}
                <span className="math">i + 1</span>.
              </li>
              <li>
                <strong>Terminaison (i = m + 1) :</strong> En particulier,{" "}
                <span className="math">c[m, n]</span> contient la longueur exacte d'une PLSC de{" "}
                <span className="math">X</span> et <span className="math">Y</span>.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "plsc-q4",
        source: "Test · Ex 1 Q4",
        skill: "Meilleur cas, pire cas, cas moyen",
        prompt: (
          <p>
            Est-ce que la complexité de <code>LONGUEUR-PLSC</code> est influencée par le contenu des
            deux séquences ?
          </p>
        ),
        answer: (
          <p>
            <strong>Non.</strong> Quel que soit le contenu de <span className="math">X</span> et{" "}
            <span className="math">Y</span>, les deux boucles imbriquées parcourent systématiquement
            toutes les <span className="math">m × n</span> cases en{" "}
            <span className="math">O(1)</span> par case sans sortie anticipée : la complexité est
            toujours <strong>Θ(m · n)</strong> dans tous les cas.
          </p>
        ),
      },
    ],
  },
  {
    id: "exo-huffman",
    title: "13. Compression de données et codages de Huffman",
    subtitle: "Sujet type du test écrit · Exercice 2 (Q1 à Q5)",
    statement: (
      <p>
        <strong>Énoncé (Test · Exercice 2) :</strong> Soit un fichier contenant les caractères
        suivants avec leurs fréquences (en milliers) : <code>a:45, b:13, c:12, d:16, e:9, f:5</code>{" "}
        (mot de code de longueur fixe : <code>a=000, b=001, c=010, d=011, e=100, f=101</code>).
      </p>
    ),
    pseudocode: `HUFFMAN(C)
  n ← |C|
  Q ← C
  for i ← 1 to n − 1 do
    allouer un nouveau nœud z
    z.gauche ← x ← EXTRAIRE-MIN(Q)
    z.droit  ← y ← EXTRAIRE-MIN(Q)
    z.fréq   ← x.fréq + y.fréq
    INSÉRER(Q, z)
  return EXTRAIRE-MIN(Q)`,
    questions: [
      {
        id: "huf-q1",
        source: "Test · Ex 2 Q1 (5P)",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Dérouler toutes les étapes de l'algorithme <code>HUFFMAN</code> pour produire
            l'arborescence finale, notamment l'arbre permettant de restituer le code de chaque
            lettre. Donner l'encodage binaire de chaque lettre.
          </p>
        ),
        answer: (
          <>
            <ol>
              <li>
                File initiale triée par fréquence :{" "}
                <code>f(5), e(9), c(12), b(13), d(16), a(45)</code>.
              </li>
              <li>
                Fusionner <code>f(5)</code> (droite/gauche) et <code>e(9)</code> → nœud{" "}
                <code>14</code>.
              </li>
              <li>
                Fusionner <code>c(12)</code> et <code>b(13)</code> → nœud <code>25</code>.
              </li>
              <li>
                Fusionner <code>14</code> et <code>d(16)</code> → nœud <code>30</code>.
              </li>
              <li>
                Fusionner <code>25</code> et <code>30</code> → nœud <code>55</code>.
              </li>
              <li>
                Fusionner <code>a(45)</code> et <code>55</code> → racine <code>100</code>.
              </li>
            </ol>
            <p>
              <strong>Encodage binaire (conforme à la table du sujet) :</strong> <code>a = 0</code>,{" "}
              <code>b = 101</code>, <code>c = 100</code>, <code>d = 111</code>,{" "}
              <code>e = 1101</code>, <code>f = 1100</code>.
            </p>
          </>
        ),
      },
      {
        id: "huf-q2",
        source: "Test · Ex 2 Q2",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Écrire l'algorithme <code>EXTRAIRE-MIN(A)</code>, qui consiste à extraire et supprimer
            le plus petit élément du tas-min <code>A</code>.
          </p>
        ),
        answer: (
          <pre>
            <code>{`EXTRAIRE-MIN(A)
  if A.taille < 1 then
    erreur "débordement négatif du tas"
  min ← A[1]
  A[1] ← A[A.taille]
  A.taille ← A.taille − 1
  Entasser-Min(A, 1)
  return min`}</code>
          </pre>
        ),
      },
      {
        id: "huf-q3",
        source: "Test · Ex 2 Q3",
        skill: "Correction et invariant de boucle",
        prompt: (
          <p>
            Proposer un invariant à la boucle principale de l'algorithme <code>HUFFMAN</code>, puis
            démontrer qu'il est correct.
          </p>
        ),
        answer: (
          <>
            <p>
              <strong>Invariant :</strong> Au début de chaque itération{" "}
              <span className="math">i</span> (<span className="math">1 ≤ i ≤ n</span>), la file{" "}
              <code>Q</code> contient <span className="math">n − i + 1</span> sous-arbres dont les
              feuilles forment une partition de <span className="math">C</span>, et il existe un
              arbre de codage optimal pour <span className="math">C</span> qui contient tous ces
              sous-arbres.
            </p>
            <ul>
              <li>
                <strong>Initialisation (i = 1) :</strong> <code>Q</code> contient les{" "}
                <span className="math">n</span> feuilles de <span className="math">C</span> ; tout
                arbre optimal contient trivialement chacune de ces feuilles.
              </li>
              <li>
                <strong>Maintenance :</strong> Par la propriété du choix glouton, les deux arbres de
                plus petite fréquence <code>x</code> et <code>y</code> peuvent être placés comme
                frères sous un nouveau nœud <code>z</code> dans un arbre optimal. Après avoir retiré{" "}
                <code>x</code> et <code>y</code> et inséré <code>z</code>, il reste{" "}
                <span className="math">n − i</span> sous-arbres contenus dans un arbre optimal.
              </li>
              <li>
                <strong>Terminaison (i = n) :</strong> Il ne reste qu'un seul arbre dans{" "}
                <code>Q</code>, qui contient toutes les lettres de <span className="math">C</span>{" "}
                et figure dans un arbre optimal : c'est donc un arbre optimal.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "huf-q4",
        source: "Test · Ex 2 Q4",
        skill: "Calculer le coût d'un algorithme",
        prompt: (
          <p>
            Soit l'algorithme <code>HUFFMAN_SIMPLE</code> si le tableau des fréquences est stocké
            dans un tableau simple sans utiliser la structure des tas. L'algorithme{" "}
            <code>HUFFMAN_TAS</code> est la version optimale utilisant les tas. Démontrer la
            complexité de <code>HUFFMAN_SIMPLE</code>. Comparer numériquement le nombre d'opérations
            de l'algorithme <code>HUFFMAN_SIMPLE</code> et l'algorithme <code>HUFFMAN_TAS</code> sur
            les 3 fichiers contenant <span className="math">10³</span> lettres,{" "}
            <span className="math">10⁶</span> lettres, <span className="math">10⁹</span> lettres.
          </p>
        ),
        answer: (
          <>
            <p>
              Dans un tableau simple non trié, chaque recherche du minimum parmi{" "}
              <span className="math">k</span> éléments coûte <span className="math">Θ(k)</span>{" "}
              (deux extractions par itération de la boucle de <span className="math">1</span> à{" "}
              <span className="math">n − 1</span>) :
            </p>
            <F>
              T_simple(n) = Σ<sub>i=1..n−1</sub> 2(n − i + 1) = Θ(n²)
            </F>
            <p>
              Avec un tas-min (<code>HUFFMAN_TAS</code>), chaque extraction/insertion coûte{" "}
              <span className="math">O(log₂ n)</span>, d'où <strong>Θ(n log₂ n)</strong> :
            </p>
            <table className="mono">
              <thead>
                <tr>
                  <th>n</th>
                  <th>HUFFMAN_SIMPLE (≈ n²)</th>
                  <th>HUFFMAN_TAS (≈ n log₂ n)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>10³</td>
                  <td>10⁶</td>
                  <td>≈ 10⁴ (10³ × 10)</td>
                </tr>
                <tr>
                  <td>10⁶</td>
                  <td>10¹²</td>
                  <td>≈ 2 × 10⁷ (10⁶ × 20)</td>
                </tr>
                <tr>
                  <td>10⁹</td>
                  <td>10¹⁸</td>
                  <td>≈ 3 × 10¹⁰ (10⁹ × 30)</td>
                </tr>
              </tbody>
            </table>
          </>
        ),
      },
      {
        id: "huf-q5",
        source: "Test · Ex 2 Q5",
        skill: "Conception & déroulement",
        prompt: (
          <p>
            Expliquer l'optimalité de l'algorithme <code>HUFFMAN</code>.
          </p>
        ),
        answer: (
          <ul>
            <li>
              <strong>Propriété du choix glouton :</strong> Les deux caractères de plus faible
              fréquence <span className="math">x</span> et <span className="math">y</span> ont la
              même profondeur maximale dans au moins un arbre de codage préfixe optimal (en les
              échangeant avec les deux feuilles les plus profondes{" "}
              <span className="math">a, b</span>, le coût <span className="math">B(T)</span> ne peut
              que diminuer ou rester égal).
            </li>
            <li>
              <strong>Sous-structure optimale :</strong> En remplaçant{" "}
              <span className="math">x, y</span> par un unique caractère{" "}
              <span className="math">z</span> de fréquence <span className="math">f(x) + f(y)</span>
              , un arbre optimal <span className="math">T′</span> sur l'alphabet réduit donne un
              arbre optimal <span className="math">T</span> avec{" "}
              <span className="math">B(T) = B(T′) + f(x) + f(y)</span>.
            </li>
          </ul>
        ),
      },
    ],
  },
];

export const examTipsBox = (
  <Method>
    <p>
      Ce cahier rassemble uniquement les algorithmes et questions issus des chapitres du cours, de
      la fiche TD1, de la fiche TD2 (avec ses corrigés) et du sujet type du test écrit.
    </p>
  </Method>
);
