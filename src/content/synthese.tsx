import { Key, Trap, type Part } from "@/components/book";

export const synthese: Part = {
  title: "Checklist d'examen & fiche de synthèse",
  chapters: [
    {
      id: "checklist",
      title: "Checklist avant de rendre sa copie",
      body: (
        <>
          <p>
            Relis ces points rapides juste avant de rendre ta feuille. C'est là que partent les
            points bêtes en examen d'algorithmique avancée.
          </p>
          <h3>1. Preuve par invariant de boucle</h3>
          <ul>
            <li>
              L'invariant décrit exactement ce qui est déjà construit <strong>au début</strong> de
              l'itération <span className="math">i</span> (généralement sur{" "}
              <span className="math">A[1..i−1]</span>).
            </li>
            <li>
              Les <strong>3 étapes</strong> sont rédigées : Initialisation, Maintenance,{" "}
              <strong>Terminaison</strong> (avec la valeur exacte de l'indice à la sortie, ex.{" "}
              <span className="math">j = n + 1</span>).
            </li>
          </ul>
          <h3>2. Calcul de coût et notations O, Ω, Θ</h3>
          <ul>
            <li>
              Le test d'une boucle <code>for</code> ou <code>while</code> s'exécute{" "}
              <strong>1 fois de plus</strong> que son corps.
            </li>
            <li>
              Ne confonds pas O (majoration) et Θ (ordre exact) ; en examen, la règle de la limite{" "}
              <span className="math">lim f(n)/g(n)</span> est la plus rapide.
            </li>
            <li>
              Attention aux constantes dans l'exposant :{" "}
              <span className="math">
                2<sup>n+1</sup> = O(2<sup>n</sup>)
              </span>{" "}
              mais{" "}
              <span className="math">
                2<sup>2n</sup> ≠ O(2<sup>n</sup>)
              </span>
              .
            </li>
          </ul>
          <h3>3. Récurrences et théorème maître</h3>
          <ul>
            <li>
              Récurrence linéaire avec constante (<span className="math">+ b</span>) : toujours
              poser <span className="math">S(n) = T(n) + b</span> avant d'écrire le polynôme
              caractéristique.
            </li>
            <li>
              Racine double <span className="math">r</span> : la solution contient{" "}
              <span className="math">(c₀ + c₁ n) rⁿ</span> (ne pas oublier le facteur{" "}
              <span className="math">n</span>).
            </li>
            <li>
              Théorème maître : comparer <span className="math">f(n)</span> à{" "}
              <span className="math">
                n<sup>log_b a</sup>
              </span>
              , justifier pourquoi le Cas 1 échoue avant de conclure au Cas 2, et vérifier la
              condition de régularité au Cas 3.
            </li>
          </ul>
          <h3>4. Tas, PLSC et Huffman</h3>
          <ul>
            <li>
              <strong>Tas (indices à 1) :</strong> Parent <span className="math">⌊i/2⌋</span>,
              Gauche <span className="math">2i</span>, Droit <span className="math">2i+1</span>.{" "}
              <code>Construire-Tas</code> part de <span className="math">⌊n/2⌋</span> jusqu'à 1.
            </li>
            <li>
              <strong>PLSC :</strong> Ligne 0 et colonne 0 remplies de <code>0</code> ; sur égalité{" "}
              <span className="math">xᵢ = yⱼ</span>, on prend la diagonale <code>↖</code> ; sinon on
              suit <code>↑</code> si <span className="math">c[i−1, j] ≥ c[i, j−1]</span>.
              Reconstruire à rebours depuis <span className="math">(m, n)</span> puis lire dans
              l'ordre.
            </li>
            <li>
              <strong>Huffman :</strong> Vérifier que la somme des fréquences à la racine égale la
              somme initiale, qu'aucun mot n'est préfixe d'un autre, et préciser la convention (0 à
              gauche, 1 à droite).
            </li>
          </ul>
          <Trap>
            <p>
              Pour <code>ChercheDeux</code> ou toute recherche dans un tableau trié, vérifie bien
              que la dichotomie cherche dans <code>A[i+1..n]</code> pour ne pas apparier un élément
              avec lui-même.
            </p>
          </Trap>
        </>
      ),
    },
    {
      id: "fiche-synthese",
      title: "Fiche de synthèse (1 page)",
      body: (
        <>
          <h3>Tableau récapitulatif des algorithmes</h3>
          <table>
            <thead>
              <tr>
                <th>Algorithme</th>
                <th>Principe</th>
                <th>Meilleur cas</th>
                <th>Moyen</th>
                <th>Pire cas</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Fibonacci récursif (fib1)</td>
                <td>Récursif naïf</td>
                <td>Θ(2⁰·⁶⁹⁴ⁿ)</td>
                <td>Θ(2⁰·⁶⁹⁴ⁿ)</td>
                <td>Θ(2⁰·⁶⁹⁴ⁿ)</td>
              </tr>
              <tr>
                <td>Fibonacci itératif (fib2)</td>
                <td>Prog. dynamique</td>
                <td>Θ(n)</td>
                <td>Θ(n)</td>
                <td>Θ(n)</td>
              </tr>
              <tr>
                <td>Recherche séquentielle</td>
                <td>Parcours linéaire</td>
                <td>Θ(1)</td>
                <td>Θ(n)</td>
                <td>Θ(n)</td>
              </tr>
              <tr>
                <td>Recherche dichotomique</td>
                <td>Diviser pour régner</td>
                <td>Θ(1)</td>
                <td>Θ(log n)</td>
                <td>Θ(log n)</td>
              </tr>
              <tr>
                <td>Exponentiation rapide</td>
                <td>Diviser pour régner</td>
                <td>O(log n)</td>
                <td>O(log n)</td>
                <td>O(log n)</td>
              </tr>
              <tr>
                <td>Tri par insertion</td>
                <td>Incrémental</td>
                <td>Θ(n)</td>
                <td>Θ(n²)</td>
                <td>Θ(n²)</td>
              </tr>
              <tr>
                <td>Tri par sélection</td>
                <td>Incrémental</td>
                <td>Θ(n²)</td>
                <td>Θ(n²)</td>
                <td>Θ(n²)</td>
              </tr>
              <tr>
                <td>Tri par fusion</td>
                <td>Diviser pour régner</td>
                <td>Θ(n log n)</td>
                <td>Θ(n log n)</td>
                <td>Θ(n log n)</td>
              </tr>
              <tr>
                <td>Construire-Tas</td>
                <td>Entasser de ⌊n/2⌋ à 1</td>
                <td>O(n)</td>
                <td>O(n)</td>
                <td>O(n)</td>
              </tr>
              <tr>
                <td>Tri par tas</td>
                <td>Tas-max en place</td>
                <td>Θ(n log n)</td>
                <td>Θ(n log n)</td>
                <td>Θ(n log n)</td>
              </tr>
              <tr>
                <td>Tri rapide</td>
                <td>Partition + récursion</td>
                <td>Θ(n log n)</td>
                <td>Θ(n log n)</td>
                <td>Θ(n²)</td>
              </tr>
              <tr>
                <td>LONGUEUR-PLSC</td>
                <td>Prog. dynamique</td>
                <td>Θ(m·n)</td>
                <td>Θ(m·n)</td>
                <td>Θ(m·n)</td>
              </tr>
              <tr>
                <td>HUFFMAN_TAS</td>
                <td>Glouton + tas-min</td>
                <td>O(n log n)</td>
                <td>O(n log n)</td>
                <td>O(n log n)</td>
              </tr>
              <tr>
                <td>HUFFMAN_SIMPLE</td>
                <td>Glouton + tableau</td>
                <td>Θ(n²)</td>
                <td>Θ(n²)</td>
                <td>Θ(n²)</td>
              </tr>
            </tbody>
          </table>

          <h3>Réflexes express</h3>
          <ul>
            <li>
              <strong>Échelle :</strong>{" "}
              <span className="math">1 ≺ log n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n!</span>
            </li>
            <li>
              <strong>Sommes :</strong> <span className="math">Σ k = n(n+1)/2</span> ·{" "}
              <span className="math">Σ k² = n(n+1)(2n+1)/6</span> ·{" "}
              <span className="math">Σ 2ᵏ (0..k) = 2ᵏ⁺¹ − 1</span>
            </li>
            <li>
              <strong>Théorème maître</strong> pour{" "}
              <span className="math">T(n) = aT(n/b) + f(n)</span> : comparer{" "}
              <span className="math">f(n)</span> à{" "}
              <span className="math">
                n<sup>log_b a</sup>
              </span>
              .
              <ul>
                <li>
                  <span className="math">f(n) = O(n^(log_b a − ε))</span> ⇒{" "}
                  <span className="math">T(n) = Θ(n^(log_b a))</span>
                </li>
                <li>
                  <span className="math">f(n) = Θ(n^(log_b a))</span> ⇒{" "}
                  <span className="math">T(n) = Θ(n^(log_b a) log n)</span>
                </li>
                <li>
                  <span className="math">f(n) = Ω(n^(log_b a + ε))</span> + régularité ⇒{" "}
                  <span className="math">T(n) = Θ(f(n))</span>
                </li>
              </ul>
            </li>
            <li>
              <strong>PLSC :</strong> <span className="math">c[i,j] = c[i−1,j−1] + 1</span> si{" "}
              <span className="math">xᵢ = yⱼ</span>, sinon{" "}
              <span className="math">max(c[i−1,j], c[i,j−1])</span>.
            </li>
            <li>
              <strong>Huffman :</strong> Fusionner répétitivement les 2 plus petites fréquences
              (coût <span className="math">B(T) = Σ f(c)·prof(c)</span>).
            </li>
          </ul>
          <Key>
            <p>
              Si tu hésites entre deux méthodes devant une question d'examen : regarde d'abord si
              l'algorithme découpe la taille par <em>b</em> (théorème maître), retranche 1 ou 2
              (polynôme caractéristique), ou remplit un tableau de sous-problèmes (programmation
              dynamique).
            </p>
          </Key>
        </>
      ),
    },
  ],
};
