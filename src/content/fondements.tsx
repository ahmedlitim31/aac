import { Link } from "@tanstack/react-router";

import { AnimatedInsertionSort } from "@/components/animations";
import { F, Key, Method, Trap, Video, type Part } from "@/components/book";
import { AsymptoticDiagram, InvariantDiagram, MasterTreeDiagram } from "@/components/diagrams";

export const fondements: Part = {
  title: "Les fondements",
  chapters: [
    {
      id: "algorithme",
      title: "Algorithme et opérations élémentaires",
      body: (
        <>
          <p>
            Un <strong>algorithme</strong> est un ensemble d'opérations de calcul élémentaires,
            organisées selon des règles précises, pour résoudre un problème. Pour chaque donnée, il
            rend une réponse après un <strong>nombre fini</strong> d'opérations.
          </p>
          <p>
            Une opération est <strong>élémentaire</strong> seulement si son temps est{" "}
            <strong>constant</strong>, c'est-à-dire qu'il ne dépend pas de la taille des opérandes.
          </p>
          <ul>
            <li>
              Addition de deux <code>int</code> (taille bornée) : élémentaire.
            </li>
            <li>Addition d'entiers de taille quelconque : pas élémentaire.</li>
            <li>
              Test d'appartenance à un ensemble : pas élémentaire (dépend de la taille de
              l'ensemble).
            </li>
          </ul>
          <p>
            Un <strong>problème</strong> est défini formellement (entrée / sortie). Une{" "}
            <strong>instance</strong> est une donnée particulière, par exemple trier ⟨5, 90, 45,
            89⟩. Un problème a en général une infinité d'instances : la complexité doit raisonner
            sur toutes à la fois, sous la forme d'une fonction de la taille{" "}
            <span className="math">n</span>.
          </p>
          <h3>Trois questions à se poser devant tout algorithme</h3>
          <ol>
            <li>Est-il correct ?</li>
            <li>
              Combien de temps lui faut-il, en fonction de <span className="math">n</span> ?
            </li>
            <li>Peut-on l'améliorer ?</li>
          </ol>
          <Key>
            <p>
              Un meilleur algorithme fait gagner des exponentielles ; une machine plus rapide, non.
              Fibonacci en est l'exemple type (chapitre Fibonacci).
            </p>
          </Key>
        </>
      ),
    },
    {
      id: "invariant",
      title: "Correction et invariant de boucle",
      body: (
        <>
          <p>
            Un algorithme est <strong>correct</strong> si, pour chaque instance d'entrée, il se
            termine avec la bonne sortie. Pour une boucle, on le prouve avec un{" "}
            <strong>invariant</strong> : une propriété vraie à l'entrée du corps de la boucle, à sa
            sortie, et à la fin de la boucle.
          </p>
          <Method>
            <ol>
              <li>
                <strong>Initialisation</strong> : l'invariant est vrai avant la première itération.
              </li>
              <li>
                <strong>Maintenance</strong> : s'il est vrai avant une itération, il reste vrai
                avant la suivante.
              </li>
              <li>
                <strong>Terminaison</strong> : à la sortie de la boucle, l'invariant donne
                exactement le résultat voulu.
              </li>
            </ol>
          </Method>
          <div className="my-6 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius)] border border-border bg-card/70 p-4 sm:px-5 print:hidden">
            <div className="min-w-0">
              <div className="font-serif text-base font-semibold text-foreground">
                Envie de manipuler pour que ça clique ?
              </div>
              <p className="!mb-0 font-serif text-sm text-muted-foreground">
                Déplace le mur de l'invariant, casse une boucle pour voir quelle étape échoue et
                construis ta preuve pas à pas.
              </p>
            </div>
            <Link
              to="/invariant"
              className="inline-flex items-center rounded-[var(--radius)] border border-primary bg-primary px-4 py-2 font-serif text-sm font-semibold !text-primary-foreground !no-underline transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Ouvrir l'atelier interactif →
            </Link>
          </div>
          <h3>Comment trouver l'invariant</h3>
          <p>
            Regarde ce que la boucle a <em>déjà construit</em> à l'itération{" "}
            <span className="math">j</span>. Presque toujours, c'est une phrase de la forme « le
            sous-tableau A[1..j−1] contient … ». Puis remplace <span className="math">j</span> par
            la valeur de sortie de la boucle : tu dois retomber sur le résultat final.
          </p>
          <InvariantDiagram />
          <table>
            <thead>
              <tr>
                <th>Algorithme</th>
                <th>Invariant</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tri par insertion</td>
                <td>A[1..j−1] contient les éléments d'origine de A[1..j−1], triés.</td>
              </tr>
              <tr>
                <td>Tri par sélection</td>
                <td>A[1..j−1] contient les j−1 plus petits éléments, triés.</td>
              </tr>
              <tr>
                <td>Tri par tas</td>
                <td>
                  A[1..i] est un tas des i plus petits ; A[i+1..n] contient les n−i plus grands,
                  triés.
                </td>
              </tr>
              <tr>
                <td>Recherche dichotomique</td>
                <td>Si x est dans A, alors x est dans A[L..R].</td>
              </tr>
              <tr>
                <td>PLSC (ligne i)</td>
                <td>
                  Pour tout i′ &lt; i et tout j, c[i′, j] = longueur d'une PLSC de X<sub>i′</sub> et
                  Y<sub>j</sub>.
                </td>
              </tr>
              <tr>
                <td>Huffman</td>
                <td>La file contient une forêt qui fait partie d'un arbre de codage optimal.</td>
              </tr>
            </tbody>
          </table>
          <h3>Exemple complet : tri par insertion</h3>
          <ul>
            <li>
              <strong>Initialisation</strong> : j = 2, A[1..1] a un seul élément, donc il est trié.
            </li>
            <li>
              <strong>Maintenance</strong> : A[1..j−1] est trié. La boucle while décale vers la
              droite les éléments plus grands que le pivot A[j], puis place le pivot à la case i+1.
              A[1..j] est donc trié.
            </li>
            <li>
              <strong>Terminaison</strong> : la boucle s'arrête à j = n+1, donc A[1..n] est trié.
              L'algorithme est correct.
            </li>
          </ul>
          <AnimatedInsertionSort />
          <Trap>
            <p>
              N'oublie jamais l'étape <strong>terminaison</strong> : c'est elle qui relie
              l'invariant à la correction. Sans elle, la preuve n'est pas finie.
            </p>
          </Trap>
          <Video
            id="IZ7fyyAsOZc"
            title="What is a Loop Invariant?"
            channel="Juan Puebla"
            note="Explication directe et concise (5 min) des trois étapes — initialisation, maintenance et terminaison — sur un exemple concret."
          />
        </>
      ),
    },
    {
      id: "cout",
      title: "Calculer le coût d'un algorithme",
      body: (
        <>
          <p>
            On travaille sur une machine à accès aléatoire, à processeur unique : les instructions
            s'exécutent l'une après l'autre. Le temps d'exécution est le{" "}
            <strong>nombre d'opérations élémentaires</strong> exécutées.
          </p>
          <h3>Opérations fondamentales</h3>
          <ul>
            <li>Recherche en mémoire centrale : nombre de comparaisons.</li>
            <li>Recherche sur disque : nombre d'accès à la mémoire secondaire.</li>
            <li>Tri : nombre de comparaisons et nombre de déplacements.</li>
            <li>Produit de matrices : nombre de multiplications et d'additions.</li>
          </ul>
          <h3>Règles de comptage</h3>
          <ul>
            <li>
              <strong>Séquence</strong> : les coûts s'additionnent.
            </li>
            <li>
              <strong>if-then-else</strong> : on majore par la branche la plus chère.
            </li>
            <li>
              <strong>Boucle</strong> : Σ P(i), où P(i) est le coût de l'itération i.
            </li>
            <li>
              <strong>Appel récursif</strong> : on obtient une équation de récurrence T(n) en
              fonction de T(k), k &lt; n.
            </li>
          </ul>
          <Method>
            <p>
              Tableau « coût / nombre de fois » : une colonne c<sub>i</sub> par ligne, une colonne
              pour le nombre d'exécutions. T(n) = Σ c<sub>i</sub> × (nombre de fois).
            </p>
            <p>
              Le test d'une boucle s'exécute <strong>une fois de plus</strong> que son corps.
            </p>
          </Method>
          <h3>Exemple : tri par insertion</h3>
          <pre>
            <code>{`                                         coût   nombre de fois
1: for j ← 2 to n do                      c1     n
2:   pivot ← A[j]                         c2     n−1
4:   i ← j − 1                            c4     n−1
5:   while i > 0 and A[i] > pivot do      c5     Σ tj
6:     A[i+1] ← A[i]                      c6     Σ (tj − 1)
7:     i ← i − 1                          c7     Σ (tj − 1)
9:   A[i+1] ← pivot                       c8     n−1`}</code>
          </pre>
          <p>
            (Les sommes vont de j = 2 à n ; t<sub>j</sub> = nombre de tests du while pour cette
            valeur de j.)
          </p>
          <ul>
            <li>
              <strong>Meilleur cas</strong> (tableau déjà trié) : t<sub>j</sub> = 1, donc T(n) = an
              + b, soit <strong>Θ(n)</strong>.
            </li>
            <li>
              <strong>Pire cas</strong> (tableau trié à l'envers) : t<sub>j</sub> = j, donc Σ j =
              n(n+1)/2 − 1, et T(n) = an² + bn + c, soit <strong>Θ(n²)</strong>.
            </li>
          </ul>
          <h3>Sommes à connaître par cœur</h3>
          <table>
            <tbody>
              <tr>
                <td>1 + 2 + … + n</td>
                <td>n(n+1)/2</td>
              </tr>
              <tr>
                <td>1 + 2 + … + (n−1)</td>
                <td>n(n−1)/2</td>
              </tr>
              <tr>
                <td>
                  1 + 2 + 4 + … + 2<sup>k</sup>
                </td>
                <td>
                  2<sup>k+1</sup> − 1
                </td>
              </tr>
              <tr>
                <td>
                  Σ i/2<sup>i</sup> (i ≥ 1)
                </td>
                <td>→ 2</td>
              </tr>
              <tr>
                <td>
                  Σ x<sup>i</sup> (|x| &lt; 1)
                </td>
                <td>1/(1−x)</td>
              </tr>
            </tbody>
          </table>
        </>
      ),
    },
    {
      id: "cas",
      title: "Meilleur cas, pire cas, cas moyen",
      body: (
        <>
          <p>
            Le coût dépend de la taille <span className="math">n</span>, mais aussi de la donnée
            elle-même. c(x) est le coût sur une instance x.
          </p>
          <F>
            Min<sub>A</sub>(n) = min<sub>|x|=n</sub> c(x)
          </F>
          <F>
            Max<sub>A</sub>(n) = max<sub>|x|=n</sub> c(x)
          </F>
          <F>
            Moy<sub>A</sub>(n) = Σ<sub>|x|=n</sub> p(x) · c(x)
          </F>
          <p>
            Si la distribution est uniforme, p(x) = 1/T(n), où T(n) est le nombre de données de
            taille n.
          </p>
          <Key>
            <p>
              Min<sub>A</sub>(n) ≤ Moy<sub>A</sub>(n) ≤ Max<sub>A</sub>(n).
            </p>
            <p>
              Si l'algorithme ne dépend que de la taille (produit de matrices, tri par sélection),
              les trois sont égaux.
            </p>
            <p>
              Le pire cas est la mesure la plus utilisée en pratique. Le cas moyen est plus dur : il
              faut un modèle de probabilités.
            </p>
          </Key>
        </>
      ),
    },
    {
      id: "notations",
      title: "Notations asymptotiques O, Ω, Θ",
      body: (
        <>
          <p>
            Pour n grand, seule compte la vitesse de croissance. On néglige les termes dominés et
            les constantes multiplicatives.
          </p>
          <h3>Définitions</h3>
          <ul>
            <li>
              <strong>f = O(g)</strong> ⟺ ∃ c &gt; 0, ∃ n<sub>0</sub>, ∀ n &gt; n<sub>0</sub> : f(n)
              ≤ c · g(n). Borne supérieure.
            </li>
            <li>
              <strong>f = Ω(g)</strong> ⟺ ∃ c &gt; 0, ∃ n<sub>0</sub>, ∀ n &gt; n<sub>0</sub> : f(n)
              ≥ c · g(n) ≥ 0. Borne inférieure. Équivaut à g = O(f).
            </li>
            <li>
              <strong>f = Θ(g)</strong> ⟺ ∃ c, d &gt; 0, ∃ n<sub>0</sub>, ∀ n &gt; n<sub>0</sub> : d
              · g(n) ≤ f(n) ≤ c · g(n). Ordre exact. Équivaut à f = O(g) et g = O(f).
            </li>
          </ul>
          <AsymptoticDiagram />
          <h3>La règle de la limite (la plus rapide en examen)</h3>
          <p>
            Calcule L = lim<sub>n→∞</sub> f(n)/g(n) :
          </p>
          <ul>
            <li>L = 0 : f = O(g) mais pas Θ (f est négligeable devant g).</li>
            <li>
              0 &lt; L &lt; ∞ : <strong>f = Θ(g)</strong>.
            </li>
            <li>L = ∞ : f = Ω(g) mais pas Θ.</li>
          </ul>
          <h3>Échelle de comparaison</h3>
          <F>
            1 ≺ log n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2<sup>n</sup> ≺ n!
          </F>
          <p>Exemples : 2n = O(n²) et 2n = O(n) ; 2n = Θ(n) mais 2n n'est pas Θ(n²).</p>
          <Trap>
            <p>
              Les constantes « devant » s'enlèvent (3n² = Θ(n²)), mais pas celles{" "}
              <strong>dans l'exposant</strong> : 2<sup>2n</sup> = 4<sup>n</sup> n'est pas O(2
              <sup>n</sup>).
            </p>
          </Trap>
          <p>
            Ordre de grandeur sur une machine à 10<sup>6</sup> opérations/s pour n = 10<sup>6</sup>{" "}
            : log n est instantané, n log n prend environ 20 s, n² environ 11 jours, 2<sup>n</sup>{" "}
            est irréalisable.
          </p>
          <Video
            id="u8AprTUkJjM"
            title="Analyzing algorithms in 7 minutes — Asymptotic Notation"
            channel="Michael Sambol"
            note="Visualise graphiquement les bornes O, Ω et Θ avec les courbes c·g(n) et le seuil n₀."
          />
        </>
      ),
    },
    {
      id: "recurrences",
      title: "Résoudre une récurrence",
      body: (
        <>
          <p>
            Un algorithme récursif donne une équation T(n) = … T(k) … Il existe trois outils.
            Choisis-le selon la forme de l'équation.
          </p>
          <table>
            <thead>
              <tr>
                <th>Forme</th>
                <th>Outil</th>
                <th>Exemple</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>T(n) = a·T(n−1) + b·T(n−2) …</td>
                <td>Polynôme caractéristique</td>
                <td>Fibonacci</td>
              </tr>
              <tr>
                <td>T(n) = a·T(n/b) + f(n)</td>
                <td>Théorème maître</td>
                <td>Dichotomie, tri fusion</td>
              </tr>
              <tr>
                <td>On te donne la solution</td>
                <td>Substitution / récurrence</td>
                <td>« Montrer que T(n) = n log n »</td>
              </tr>
            </tbody>
          </table>

          <h3>1. Récurrences linéaires à coefficients constants</h3>
          <p>
            Pour a<sub>n</sub> = c<sub>1</sub>a<sub>n−1</sub> + c<sub>2</sub>a<sub>n−2</sub> + … + c
            <sub>k</sub>a<sub>n−k</sub> :
          </p>
          <Method>
            <ol>
              <li>
                Polynôme caractéristique : q(z) = z<sup>k</sup> − c<sub>1</sub>z<sup>k−1</sup> − … −
                c<sub>k</sub>.
              </li>
              <li>
                Racines β<sub>i</sub> avec leurs multiplicités v<sub>i</sub>.
              </li>
              <li>
                Solution générale : a<sub>n</sub> = Σ<sub>i</sub> Σ
                <sub>
                  0≤j&lt;v<sub>i</sub>
                </sub>{" "}
                c<sub>i,j</sub> n<sup>j</sup> β<sub>i</sub>
                <sup>n</sup>.
              </li>
              <li>
                Coefficients : on les trouve avec les conditions initiales a<sub>0</sub>, a
                <sub>1</sub>.
              </li>
              <li>La complexité est donnée par la racine de plus grand module.</li>
            </ol>
          </Method>
          <p>
            Deux racines simples r<sub>1</sub>, r<sub>2</sub> donnent a<sub>n</sub> = c<sub>1</sub>r
            <sub>1</sub>
            <sup>n</sup> + c<sub>2</sub>r<sub>2</sub>
            <sup>n</sup>. Une racine double r donne a<sub>n</sub> = (c<sub>0</sub> + c<sub>1</sub>n)
            r<sup>n</sup>.
          </p>
          <p>
            S'il y a une constante (T(n) = T(n−1) + T(n−2) + 3), on pose s(n) = T(n) + 3 pour
            retrouver une équation homogène.
          </p>

          <h3>2. Théorème maître (diviser pour régner)</h3>
          <p>
            Pour T(n) = a·T(n/b) + f(n), avec a ≥ 1 et b &gt; 1, on compare f(n) à{" "}
            <strong>
              n
              <sup>
                log<sub>b</sub> a
              </sup>
            </strong>{" "}
            :
          </p>
          <ul>
            <li>
              <strong>Cas 1</strong> : f(n) = O(n
              <sup>
                log<sub>b</sub>a − ε
              </sup>
              ), donc T(n) = Θ(n
              <sup>
                log<sub>b</sub>a
              </sup>
              ). Les feuilles dominent.
            </li>
            <li>
              <strong>Cas 2</strong> : f(n) = Θ(n
              <sup>
                log<sub>b</sub>a
              </sup>
              ), donc T(n) = Θ(n
              <sup>
                log<sub>b</sub>a
              </sup>{" "}
              · log n). Tous les niveaux pèsent autant.
            </li>
            <li>
              <strong>Cas 3</strong> : f(n) = Ω(n
              <sup>
                log<sub>b</sub>a + ε
              </sup>
              ) et a·f(n/b) ≤ c·f(n) avec c &lt; 1, donc T(n) = Θ(f(n)). La racine domine.
            </li>
          </ul>
          <MasterTreeDiagram />
          <table>
            <thead>
              <tr>
                <th>Algorithme</th>
                <th>Récurrence</th>
                <th>
                  n
                  <sup>
                    log<sub>b</sub>a
                  </sup>
                </th>
                <th>Cas</th>
                <th>Résultat</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dichotomie</td>
                <td>T(n/2) + 1</td>
                <td>n⁰ = 1</td>
                <td>2</td>
                <td>Θ(log n)</td>
              </tr>
              <tr>
                <td>Tri fusion</td>
                <td>2T(n/2) + n</td>
                <td>n</td>
                <td>2</td>
                <td>Θ(n log n)</td>
              </tr>
              <tr>
                <td>Exponentiation rapide</td>
                <td>T(n/2) + 1</td>
                <td>1</td>
                <td>2</td>
                <td>Θ(log n)</td>
              </tr>
              <tr>
                <td>Exemple</td>
                <td>4T(n/2) + n</td>
                <td>n²</td>
                <td>1</td>
                <td>Θ(n²)</td>
              </tr>
              <tr>
                <td>Exemple</td>
                <td>2T(n/2) + n²</td>
                <td>n</td>
                <td>3</td>
                <td>Θ(n²)</td>
              </tr>
            </tbody>
          </table>

          <h3>3. Substitution (preuve par récurrence)</h3>
          <p>
            On suppose n = 2<sup>k</sup>, on prouve P(k) pour le cas de base, puis P(k) ⇒ P(k+1). Un
            exemple complet est dans les exercices.
          </p>
          <Video
            id="OynWkEj0S-s"
            title="2.4.1 Masters Theorem in Algorithms for Dividing Function #1"
            channel="Abdul Bari"
            note="Explique en détail au tableau comment appliquer le théorème maître sur T(n) = a·T(n/b) + f(n)."
          />
        </>
      ),
    },
  ],
};
