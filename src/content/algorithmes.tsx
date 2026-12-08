import {
  AnimatedBinarySearch,
  AnimatedHeapSort,
  AnimatedHuffman,
  AnimatedInsertionSort,
  AnimatedMergeSort,
  AnimatedPlsc,
  AnimatedQuicksortPartition,
} from "@/components/animations";
import { F, Key, Trap, Video, type Part } from "@/components/book";
import {
  BinarySearchAndExpDiagram,
  FibonacciDiagram,
  HeapDualDiagram,
  HuffmanTreeDiagram,
  InsertionVsSelectionDiagram,
  MergeSortTreeDiagram,
  PlscTransitionsDiagram,
  QuicksortPartitionDiagram,
} from "@/components/diagrams";

export const algorithmes: Part = {
  title: "Les algorithmes du cours",
  chapters: [
    {
      id: "fibonacci",
      title: "Fibonacci : exponentiel ou linéaire",
      body: (
        <>
          <p>
            F<sub>0</sub> = 0, F<sub>1</sub> = 1, F<sub>n</sub> = F<sub>n−1</sub> + F<sub>n−2</sub>.
            Cela donne 0, 1, 1, 2, 3, 5, 8, 13, 21, 34…
          </p>
          <h3>Version récursive : fib1</h3>
          <pre>
            <code>{`fib1(n)
  if n = 0 then return 0
  else if n = 1 then return 1
  else return fib1(n−1) + fib1(n−2)`}</code>
          </pre>
          <p>
            T(n) ≤ 2 pour n ≤ 1, et T(n) = T(n−1) + T(n−2) + 3. On obtient{" "}
            <strong>
              T(n) ≈ 2<sup>0.694n</sup>
            </strong>{" "}
            : la croissance est exponentielle. Le calcul de F<sub>200</sub> demande au moins 2
            <sup>138</sup> pas, soit environ 2<sup>92</sup> secondes même à 40×10<sup>12</sup>{" "}
            instructions/s.
          </p>
          <p>
            La cause : les mêmes appels sont recalculés de nombreuses fois dans l'arbre d'appels.
          </p>
          <h3>Version itérative : fib2</h3>
          <pre>
            <code>{`fib2(n)
  if n = 0 then return 0
  créer F[0..n] ; F[0] ← 0 ; F[1] ← 1
  for i ← 2 to n do
    F[i] ← F[i−1] + F[i−2]
  return F[n]`}</code>
          </pre>
          <p>
            La boucle fait n−1 pas : <strong>Θ(n)</strong>. On stocke les résultats déjà calculés.
            C'est l'idée de la programmation dynamique.
          </p>
          <FibonacciDiagram />
          <Key>
            <p>
              Loi de Moore : la puissance double tous les 18 mois, mais avec fib1 on ne gagne
              qu'environ un terme de plus par an. Seul un meilleur algorithme casse l'exponentielle.
            </p>
          </Key>
          <Video
            id="5dRGRueKU3M"
            title="4 Principle of Optimality — Dynamic Programming introduction"
            channel="Abdul Bari"
            note="Montre sur Fibonacci pourquoi les sous-appels répétés mènent à O(2ⁿ) et comment la mémoïsation / tabulation ramène en O(n)."
          />
        </>
      ),
    },
    {
      id: "tris-simples",
      title: "Tri par insertion et tri par sélection",
      body: (
        <>
          <h3>Tri par insertion</h3>
          <pre>
            <code>{`Tri-Insertion(A)
  for j ← 2 to n do
    pivot ← A[j]
    i ← j − 1
    while i > 0 and A[i] > pivot do
      A[i+1] ← A[i]
      i ← i − 1
    A[i+1] ← pivot`}</code>
          </pre>
          <p>Meilleur cas Θ(n) (tableau déjà trié), pire cas Θ(n²) (tableau trié à l'envers).</p>
          <h3>Tri par sélection</h3>
          <pre>
            <code>{`Tri-Selection(A)
  for j ← 1 to n−1 do
    min ← j
    for i ← j+1 to n do
      if A[i] < A[min] then min ← i
    échanger A[j] et A[min]`}</code>
          </pre>
          <p>
            La boucle interne s'exécute toujours entièrement : (n−1) + (n−2) + … + 1 = n(n−1)/2
            comparaisons. <strong>Θ(n²) dans le meilleur et dans le pire cas.</strong>
          </p>
          <InsertionVsSelectionDiagram />
          <AnimatedInsertionSort />
          <Trap>
            <p>
              Le tri par insertion s'adapte à la donnée, le tri par sélection non. On te demandera
              souvent de le justifier.
            </p>
          </Trap>
          <Video
            id="g-PGLbMth_g"
            title="Selection sort in 3 minutes"
            channel="Michael Sambol"
            note="Animation rapide du balayage complet à chaque étape pour trouver le minimum."
          />
        </>
      ),
    },
    {
      id: "fusion",
      title: "Diviser pour régner et tri par fusion",
      body: (
        <>
          <p>Le paradigme a trois étapes à chaque niveau :</p>
          <ol>
            <li>
              <strong>Diviser</strong> le problème en sous-problèmes plus petits.
            </li>
            <li>
              <strong>Régner</strong> : résoudre récursivement les sous-problèmes (directement s'ils
              sont assez petits).
            </li>
            <li>
              <strong>Combiner</strong> les solutions.
            </li>
          </ol>
          <F>T(n) = Θ(1) si n ≤ c ; sinon T(n) = a·T(n/b) + D(n) + C(n)</F>
          <pre>
            <code>{`Tri-Fusion(A, p, r)
  if p < r then
    q ← ⌊(p + r) / 2⌋
    Tri-Fusion(A, p, q)
    Tri-Fusion(A, q+1, r)
    Fusionner(A, p, q, r)`}</code>
          </pre>
          <ul>
            <li>Diviser : on calcule le milieu, D(n) = Θ(1).</li>
            <li>Régner : deux sous-problèmes de taille n/2, soit 2T(n/2).</li>
            <li>Combiner : Fusionner coûte C(n) = Θ(n).</li>
          </ul>
          <F>T(n) = 2T(n/2) + Θ(n) = Θ(n log n)</F>
          <p>
            C'est meilleur que l'insertion : n log n &lt; n² à partir d'un certain n<sub>0</sub>. Le
            coût est le même dans tous les cas.
          </p>
          <MergeSortTreeDiagram />
          <AnimatedMergeSort />
          <Video
            id="4VqmGXwpLqc"
            title="Merge sort in 3 minutes"
            channel="Michael Sambol"
            note="Visualisation animée de la division en deux moitiés puis de la fusion triée en Θ(n log n)."
          />
        </>
      ),
    },
    {
      id: "dichotomie",
      title: "Recherche dichotomique et exponentiation rapide",
      body: (
        <>
          <p>
            Le tableau A[1..n] doit être <strong>trié</strong>. On compare x au milieu, puis on
            recommence sur la bonne moitié.
          </p>
          <pre>
            <code>{`RechDicho(A, x, L, R)
  if L > R then return −1
  m ← ⌊(L + R) / 2⌋
  if A[m] < x then return RechDicho(A, x, m+1, R)
  else if A[m] > x then return RechDicho(A, x, L, m−1)
  else return m`}</code>
          </pre>
          <p>
            T(n) = T(n/2) + 1, d'où <strong>Θ(log n)</strong>. La version itérative (avec while L ≤
            R) a exactement le même coût.
          </p>
          <h3>Exponentiation rapide</h3>
          <p>
            x<sup>n</sup> = (x²)<sup>n/2</sup> si n est pair, x · (x²)<sup>(n−1)/2</sup> si n est
            impair.
          </p>
          <pre>
            <code>{`PuissDyn(x, n)
  if n = 0 then return 1
  else if n pair then return PuissDyn(x·x, n/2)
  else return x · PuissDyn(x·x, (n−1)/2)`}</code>
          </pre>
          <p>
            La méthode naïve est en Θ(n). Ici, n est divisé par 2 à chaque appel :{" "}
            <strong>O(log n)</strong>.
          </p>
          <BinarySearchAndExpDiagram />
          <AnimatedBinarySearch />
          <Video
            id="fDKIpRe8GW4"
            title="Binary search in 4 minutes"
            channel="Michael Sambol"
            note="Animation du déplacement des bornes L, M et R divisant l'intervalle par 2 à chaque comparaison."
          />
        </>
      ),
    },
    {
      id: "tas",
      title: "Tas et tri par tas",
      body: (
        <>
          <p>
            Un <strong>tas-max</strong> est un arbre binaire presque complet, stocké dans un
            tableau, où chaque nœud est ≥ à ses fils.
          </p>
          <F>Parent(i) = ⌊i/2⌋ · Gauche(i) = 2i · Droit(i) = 2i + 1</F>
          <p>
            Propriété à vérifier : <strong>A[⌊i/2⌋] ≥ A[i]</strong> pour tout i ≥ 2 (pour un
            tas-min, c'est ≤).
          </p>
          <HeapDualDiagram />
          <AnimatedHeapSort />
          <pre>
            <code>{`Entasser(A, i, n)             // fait descendre A[i]
  l ← 2i ; r ← 2i+1 ; max ← i
  if l ≤ n and A[l] > A[max] then max ← l
  if r ≤ n and A[r] > A[max] then max ← r
  if max ≠ i then
    échanger A[i] et A[max]
    Entasser(A, max, n)

Construire-Tas(A)
  for i ← ⌊n/2⌋ downto 1 do Entasser(A, i, n)

TriTas(A)
  Construire-Tas(A)
  for i ← n downto 2 do
    échanger A[1] et A[i]
    Entasser(A, 1, i−1)`}</code>
          </pre>
          <table>
            <thead>
              <tr>
                <th>Opération</th>
                <th>Coût</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Hauteur d'un tas de n éléments</td>
                <td>⌊log n⌋</td>
              </tr>
              <tr>
                <td>Entasser</td>
                <td>O(log n)</td>
              </tr>
              <tr>
                <td>Construire-Tas</td>
                <td>O(n)</td>
              </tr>
              <tr>
                <td>TriTas</td>
                <td>Θ(n log n), en meilleur et en pire cas</td>
              </tr>
              <tr>
                <td>Extraire-Min / Insérer</td>
                <td>O(log n)</td>
              </tr>
            </tbody>
          </table>
          <pre>
            <code>{`Extraire-Min(A)              // tas-min, taille n
  if n < 1 then erreur "tas vide"
  min ← A[1]
  A[1] ← A[n] ; n ← n − 1
  Entasser-Min(A, 1, n)
  return min`}</code>
          </pre>
          <Video
            id="2DmK_H7IdTo"
            title="Heap sort in 4 minutes"
            channel="Michael Sambol"
            note="Montre l'arbre et le tableau synchronisés pendant Construire-Tas, les échanges avec la racine et Entasser."
          />
        </>
      ),
    },
    {
      id: "rapide",
      title: "Tri rapide",
      body: (
        <>
          <pre>
            <code>{`TriRapide(A, p, r)
  if p < r then
    q ← Partition(A, p, r)
    TriRapide(A, p, q−1)
    TriRapide(A, q+1, r)

Partition(A, p, r)            // pivot = A[r]
  x ← A[r] ; i ← p − 1
  for j ← p to r−1 do
    if A[j] ≤ x then i ← i+1 ; échanger A[i] et A[j]
  échanger A[i+1] et A[r]
  return i + 1`}</code>
          </pre>
          <p>Partition coûte Θ(n).</p>
          <table>
            <thead>
              <tr>
                <th>Cas</th>
                <th>Situation</th>
                <th>Récurrence</th>
                <th>Coût</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Meilleur</td>
                <td>Le pivot coupe en deux moitiés</td>
                <td>2T(n/2) + n</td>
                <td>Θ(n log n)</td>
              </tr>
              <tr>
                <td>Pire</td>
                <td>Tableau déjà trié : partition 0 / n−1</td>
                <td>T(n−1) + n</td>
                <td>Θ(n²)</td>
              </tr>
              <tr>
                <td>Moyen</td>
                <td>Pivot aléatoire</td>
                <td>(1/n) Σ (T(q) + T(n−q−1)) + n</td>
                <td>Θ(n log n) ≈ 1.39 n log n</td>
              </tr>
            </tbody>
          </table>
          <p>Pire cas : T(n) = n + (n−1) + … + 1 = n(n+1)/2, soit Θ(n²).</p>
          <QuicksortPartitionDiagram />
          <AnimatedQuicksortPartition />
          <Video
            id="Hoixgm4-P4M"
            title="Quick sort in 4 minutes"
            channel="Michael Sambol"
            note="Animation du choix du pivot, du partitionnement en place et de la récursion."
          />
        </>
      ),
    },
    {
      id: "plsc",
      title: "Plus longue sous-séquence commune (programmation dynamique)",
      body: (
        <>
          <p>
            Une <strong>sous-séquence</strong> garde l'ordre mais pas forcément la contiguïté. Entre
            X = ⟨x<sub>1</sub>..x<sub>m</sub>⟩ et Y = ⟨y<sub>1</sub>..y<sub>n</sub>⟩, on cherche la
            plus longue sous-séquence commune.
          </p>
          <h3>Récurrence</h3>
          <F>c[i, j] = 0 si i = 0 ou j = 0</F>
          <F>
            c[i, j] = c[i−1, j−1] + 1 si x<sub>i</sub> = y<sub>j</sub>
          </F>
          <F>c[i, j] = max(c[i−1, j], c[i, j−1]) sinon</F>
          <PlscTransitionsDiagram />
          <AnimatedPlsc />
          <pre>
            <code>{`LONGUEUR-PLSC(X, Y)
  for i ← 0 to m do c[i,0] ← 0
  for j ← 0 to n do c[0,j] ← 0
  for i ← 1 to m do
    for j ← 1 to n do
      if x_i = y_j then c[i,j] ← c[i−1,j−1] + 1 ; b[i,j] ← "↖"
      else if c[i−1,j] ≥ c[i,j−1] then c[i,j] ← c[i−1,j] ; b[i,j] ← "↑"
      else c[i,j] ← c[i,j−1] ; b[i,j] ← "←"
  return c, b

IMPRIMER-PLSC(b, X, i, j)
  if i = 0 or j = 0 then return
  if b[i,j] = "↖" then IMPRIMER-PLSC(b, X, i−1, j−1) ; afficher x_i
  else if b[i,j] = "↑" then IMPRIMER-PLSC(b, X, i−1, j)
  else IMPRIMER-PLSC(b, X, i, j−1)`}</code>
          </pre>
          <Key>
            <p>
              LONGUEUR-PLSC est en <strong>Θ(m·n)</strong> en temps et en mémoire. IMPRIMER-PLSC est
              en O(m + n).
            </p>
            <p>
              Le contenu des séquences n'influence <strong>pas</strong> la complexité : les deux
              boucles sont toujours parcourues entièrement, et chaque case coûte O(1).
            </p>
          </Key>
          <Video
            id="sSno9rV8Rhg"
            title="4.9 Longest Common Subsequence (LCS) — Recursion and Dynamic Programming"
            channel="Abdul Bari"
            note="Passe de l'arbre récursif au remplissage complet du tableau c[i, j] et à la reconstruction par flèches."
          />
        </>
      ),
    },
    {
      id: "huffman",
      title: "Codage de Huffman (algorithme glouton)",
      body: (
        <>
          <p>
            On cherche un code binaire <strong>préfixe</strong> (aucun mot de code n'est le début
            d'un autre) qui minimise la taille du fichier : B(T) = Σ f(c) · profondeur(c).
          </p>
          <pre>
            <code>{`HUFFMAN(C)                   // C : n caractères avec fréquences
  n ← |C| ; Q ← tas-min construit avec C
  for i ← 1 to n−1 do
    z ← nouveau nœud
    z.gauche ← x ← EXTRAIRE-MIN(Q)
    z.droit  ← y ← EXTRAIRE-MIN(Q)
    z.freq   ← x.freq + y.freq
    INSÉRER(Q, z)
  return EXTRAIRE-MIN(Q)       // racine de l'arbre`}</code>
          </pre>
          <p>
            Gauche = 0, droite = 1. Le code d'une lettre est le chemin de la racine jusqu'à sa
            feuille.
          </p>
          <HuffmanTreeDiagram />
          <AnimatedHuffman />
          <table>
            <thead>
              <tr>
                <th>Version</th>
                <th>Coût d'une extraction</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>HUFFMAN_TAS</td>
                <td>O(log n)</td>
                <td>
                  n−1 itérations × O(log n) = <strong>O(n log n)</strong>
                </td>
              </tr>
              <tr>
                <td>HUFFMAN_SIMPLE (tableau)</td>
                <td>O(n) (parcours pour trouver le min)</td>
                <td>
                  Σ (n−i) = <strong>O(n²)</strong>
                </td>
              </tr>
            </tbody>
          </table>
          <h3>Pourquoi Huffman est optimal</h3>
          <ul>
            <li>
              <strong>Choix glouton</strong> : les deux caractères les moins fréquents x, y peuvent
              être frères à la plus grande profondeur d'un arbre optimal. On le montre par échange :
              les mettre plus haut ne peut pas diminuer le coût.
            </li>
            <li>
              <strong>Sous-structure optimale</strong> : en remplaçant x et y par un caractère z de
              fréquence f(x) + f(y), un arbre optimal pour le nouvel alphabet donne un arbre optimal
              pour l'ancien, car B(T) = B(T′) + f(x) + f(y).
            </li>
          </ul>
          <Video
            id="B3y0RsVCyrw"
            title="Huffman Codes: An Information Theory Perspective"
            channel="Reducible"
            note="Excellente animation montrant la logique des codes préfixes, la construction de l'arbre glouton et pourquoi le codage est optimal."
          />
        </>
      ),
    },
  ],
};
