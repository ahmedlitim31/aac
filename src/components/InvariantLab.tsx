import { useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";

type Phase = "init" | "maintenance" | "termination";

type VisualMode = "prefix" | "suffix-heap" | "window" | "dp-table" | "forest";

type ForestItem = {
  id: string;
  label: string;
  freq: number;
  leaves: string;
  isMerged?: boolean;
};

type StepSnapshot = {
  label: string;
  phase: Phase;
  activeLine: number;
  array: number[];
  /** For prefix mode: 1..doneCount is finished green zone */
  doneCount?: number;
  /** For suffix-heap mode: A[1..heapEnd] is max-heap, A[heapEnd+1..n] is sorted green suffix */
  heapEnd?: number;
  /** Current 1-based loop index cursor */
  cursorIdx?: number;
  /** For binary search: 1-based active interval [left..right] and mid */
  windowRange?: [number, number];
  midIdx?: number;
  foundIdx?: number;
  /** For PLSC DP table: rows 0..readyRows are filled & exact, currentRow is next to compute */
  dpReadyRows?: number;
  dpCurrentRow?: number;
  dpGrid?: Array<Array<number | null>>;
  /** For Huffman: current forest inside priority queue Q */
  forest?: ForestItem[];
  vars: Array<{ name: string; value: string }>;
  invariantFormula: string;
  invariantValue: string;
  invariantHolds: boolean;
  explanation: string;
};

type SabotageId = "none" | "init" | "maintenance" | "termination";

type SabotageOption = {
  id: SabotageId;
  label: string;
  codeHint: string;
  summary: string;
};

type BoundaryChallenge = {
  prompt: string;
  array: number[];
  targetIndex: number;
  mode: "prefix" | "suffix-heap" | "window" | "dp-rows";
  correctBoundary: number;
  correctWindow?: [number, number];
  windowChoices?: Array<{ label: string; range: [number, number]; reason: string }>;
  dpRowChoices?: Array<{ label: string; readyRows: number; reason: string }>;
  valueQuestion: string;
  valueChoices: Array<{ label: string; correct: boolean; feedback: string }>;
  successFeedback: string;
};

type ProofSlot = {
  id: "invariant" | "init" | "maintenance" | "termination";
  title: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
  }>;
};

type LevelConfig = {
  id: "somme" | "max" | "trisel" | "rechseq" | "dicho" | "insertion" | "tas" | "plsc" | "huffman";
  order: string;
  title: string;
  difficulty: string;
  subtitle: string;
  visualMode: VisualMode;
  code: string[];
  checkpointAfterLine: number;
  invariantStatement: string;
  sabotages: SabotageOption[];
  getSteps: (sabotage: SabotageId) => StepSnapshot[];
  challenge: BoundaryChallenge;
  proofSlots: ProofSlot[];
  fullExamProof: {
    invariant: string;
    init: string;
    maintenance: string;
    termination: string;
  };
};

const PLSC_X = ["A", "B", "C"];
const PLSC_Y = ["B", "A", "C"];

const LEVELS: LevelConfig[] = [
  {
    id: "somme",
    order: "01",
    title: "SOMME(A)",
    difficulty: "Base · Très facile",
    subtitle: "Additionner les éléments de A[1..n] avec une seule boucle simple.",
    visualMode: "prefix",
    code: ["SOMME(A)", "  s ← 0", "  for i ← 1 to n do", "    s ← s + A[i]", "  return s"],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque itération i, s contient la somme des éléments de A[1..i−1].",
    sabotages: [
      {
        id: "none",
        label: "Code normal",
        codeHint: "s ← 0  et  for i ← 1 to n",
        summary: "Toutes les étapes respectent l'invariant : le résultat final est exact.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (s ← 10)",
        codeHint: "Ligne 2 changée en : s ← 10",
        summary:
          "Le corps de boucle est bon, mais on part d'une valeur fausse avant même le tour 1.",
      },
      {
        id: "termination",
        label: "Casser la Terminaison (to n − 1)",
        codeHint: "Ligne 3 changée en : for i ← 1 to n − 1 do",
        summary: "Initialisation et Maintenance restent vraies, mais la boucle s'arrête trop tôt.",
      },
    ],
    getSteps: (sabotage) => {
      const arr = [3, 5, 2, 4];
      if (sabotage === "init") {
        return [
          {
            label: "Avant le tour 1",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 0,
            cursorIdx: 1,
            vars: [
              { name: "i", value: "1" },
              { name: "s", value: "10" },
            ],
            invariantFormula: "s == somme(A[1..0])",
            invariantValue: "10 ≠ 0 (A[1..0] est vide)",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : avant le tour 1, 0 case a été traitée, mais s vaut déjà 10 au lieu de 0.",
          },
          {
            label: "Début du tour 2",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "i", value: "2" },
              { name: "s", value: "13" },
            ],
            invariantFormula: "s == somme(A[1..1])",
            invariantValue: "13 ≠ 3",
            invariantHolds: false,
            explanation:
              "Même si la ligne s ← s + A[1] fonctionne bien (10 + 3 = 13), l'erreur de départ se propage.",
          },
          {
            label: "Début du tour 3",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 2,
            cursorIdx: 3,
            vars: [
              { name: "i", value: "3" },
              { name: "s", value: "18" },
            ],
            invariantFormula: "s == somme(A[1..2])",
            invariantValue: "18 ≠ 3 + 5 = 8",
            invariantHolds: false,
            explanation: "L'écart de +10 ne disparaîtra jamais.",
          },
          {
            label: "Sortie (i = 5)",
            phase: "termination",
            activeLine: 4,
            array: arr,
            doneCount: 4,
            vars: [
              { name: "i", value: "5 (n+1)" },
              { name: "s", value: "24" },
            ],
            invariantFormula: "s == somme(A[1..4])",
            invariantValue: "24 ≠ 14",
            invariantHolds: false,
            explanation:
              "À la sortie, l'algorithme renvoie 24 au lieu de 14 parce que l'Initialisation était fausse.",
          },
        ];
      }

      if (sabotage === "termination") {
        return [
          {
            label: "Avant le tour 1",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 0,
            cursorIdx: 1,
            vars: [
              { name: "i", value: "1" },
              { name: "s", value: "0" },
            ],
            invariantFormula: "s == somme(A[1..0])",
            invariantValue: "0 == 0",
            invariantHolds: true,
            explanation: "Initialisation OK : A[1..0] est vide et s = 0.",
          },
          {
            label: "Début du tour 2",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "i", value: "2" },
              { name: "s", value: "3" },
            ],
            invariantFormula: "s == somme(A[1..1])",
            invariantValue: "3 == 3",
            invariantHolds: true,
            explanation: "Maintenance OK : s = 0 + 3 = 3.",
          },
          {
            label: "Début du tour 3",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 2,
            cursorIdx: 3,
            vars: [
              { name: "i", value: "3" },
              { name: "s", value: "8" },
            ],
            invariantFormula: "s == somme(A[1..2])",
            invariantValue: "8 == 3 + 5",
            invariantHolds: true,
            explanation: "Maintenance OK : s = 3 + 5 = 8.",
          },
          {
            label: "Sortie trop tôt (i = 4 = n)",
            phase: "termination",
            activeLine: 4,
            array: arr,
            doneCount: 3,
            cursorIdx: 4,
            vars: [
              { name: "i", value: "4 (n)" },
              { name: "s", value: "10" },
            ],
            invariantFormula: "Attendu : somme(A[1..4]) = 14",
            invariantValue: "Obtenu : somme(A[1..3]) = 10 (A[4]=4 oublié !)",
            invariantHolds: false,
            explanation:
              "Terminaison CASSÉE : la boucle s'arrête à i = n = 4. En remplaçant i dans A[1..i−1], on n'obtient que A[1..3] !",
          },
        ];
      }

      return [
        {
          label: "Initialisation (i = 1)",
          phase: "init",
          activeLine: 1,
          array: arr,
          doneCount: 0,
          cursorIdx: 1,
          vars: [
            { name: "i", value: "1" },
            { name: "s", value: "0" },
          ],
          invariantFormula: "s == somme(A[1..0])",
          invariantValue: "0 == 0 (zone verte vide)",
          invariantHolds: true,
          explanation:
            "On est juste avant le tour 1 : le mur est à 0, A[1..0] est vide, et la ligne s ← 0 rend l'invariant vrai.",
        },
        {
          label: "Début du tour 2",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 1,
          cursorIdx: 2,
          vars: [
            { name: "i", value: "2" },
            { name: "s", value: "3" },
          ],
          invariantFormula: "s == somme(A[1..1])",
          invariantValue: "3 == 3",
          invariantHolds: true,
          explanation:
            "Le tour 1 a fait s ← 0 + A[1] = 3. Le mur avance d'une case : A[1..1] est vert et s = 3.",
        },
        {
          label: "Début du tour 3",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 2,
          cursorIdx: 3,
          vars: [
            { name: "i", value: "3" },
            { name: "s", value: "8" },
          ],
          invariantFormula: "s == somme(A[1..2])",
          invariantValue: "8 == 3 + 5",
          invariantHolds: true,
          explanation:
            "Le tour 2 a ajouté A[2] = 5. Avant d'entrer dans le tour 3, s = 8 vaut bien la somme des 2 premières cases.",
        },
        {
          label: "Début du tour 4",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 3,
          cursorIdx: 4,
          vars: [
            { name: "i", value: "4" },
            { name: "s", value: "10" },
          ],
          invariantFormula: "s == somme(A[1..3])",
          invariantValue: "10 == 3 + 5 + 2",
          invariantHolds: true,
          explanation:
            "Le tour 3 a ajouté A[3] = 2. Avant le dernier tour (i = 4), s = 10 correspond à A[1..3].",
        },
        {
          label: "Sortie (i = 5 = n + 1)",
          phase: "termination",
          activeLine: 4,
          array: arr,
          doneCount: 4,
          vars: [
            { name: "i", value: "5 (n+1)" },
            { name: "s", value: "14" },
          ],
          invariantFormula: "s == somme(A[1..4])",
          invariantValue: "14 == 3 + 5 + 2 + 4",
          invariantHolds: true,
          explanation:
            "Terminaison : la boucle s'arrête à i = n + 1 = 5. On remplace i par 5 dans A[1..i−1] → on obtient A[1..4], tout le tableau !",
        },
      ];
    },
    challenge: {
      prompt:
        "Pause à l'entrée du tour i = 3 (juste avant que la ligne s ← s + A[3] ne s'exécute). Clique sur la dernière case qui est DÉJÀ finie à gauche du mur :",
      array: [6, 2, 9, 4],
      targetIndex: 3,
      mode: "prefix",
      correctBoundary: 2,
      valueQuestion: "Et combien vaut la variable s exactement à cet instant (début de i = 3) ?",
      valueChoices: [
        {
          label: "s = 8 (somme de 6 et 2)",
          correct: true,
          feedback:
            "Exact ! À l'entrée de i = 3, seuls A[1] et A[2] ont été ajoutés (6 + 2 = 8). A[3] = 9 attend encore.",
        },
        {
          label: "s = 17 (somme de 6, 2 et 9)",
          correct: false,
          feedback:
            "Pas encore ! 17 sera la valeur APRÈS la ligne s ← s + A[3] (donc au début de i = 4).",
        },
        {
          label: "s = 6 (seulement A[1])",
          correct: false,
          feedback: "Non, le tour i = 2 est déjà terminé ! A[1..2] est donc déjà inclus.",
        },
      ],
      successFeedback:
        "Bravo ! Tu as placé le mur entre A[2] et A[3] : au début du tour 3, c'est toujours A[1..2] (donc A[1..i−1]) qui est déjà terminé.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Que vaut s au début de chaque itération i ?",
        options: [
          {
            id: "a",
            label: "s = somme des éléments de A[1..i−1]",
            correct: true,
            feedback: "Exact : avant d'exécuter le corps pour i, on a sommé jusqu'à i−1.",
          },
          {
            id: "b",
            label: "s = somme des éléments de A[1..i]",
            correct: false,
            feedback:
              "Piège classique ! A[i] n'est ajouté qu'à l'intérieur du tour i. À i = 1, A[1..1] ne vaut pas 0 !",
          },
          {
            id: "c",
            label: "s = somme de A[i..n]",
            correct: false,
            feedback: "Non, la boucle parcourt de gauche à droite en partant de 1.",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation",
        prompt: "Pourquoi l'invariant est-il vrai pour i = 1 ?",
        options: [
          {
            id: "a",
            label: "A[1..0] est vide (somme = 0) et la ligne 1 a mis s ← 0.",
            correct: true,
            feedback: "Impeccable : le préfixe vide a bien une somme nulle.",
          },
          {
            id: "b",
            label: "Parce que s contient A[1].",
            correct: false,
            feedback: "Non, avant la boucle, s vaut 0, pas A[1].",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Comment passe-t-on de i à i + 1 ?",
        options: [
          {
            id: "a",
            label:
              "Si s = somme(A[1..i−1]), alors s ← s + A[i] donne somme(A[1..i]), vrai pour i + 1.",
            correct: true,
            feedback: "Exact : ajouter A[i] fait avancer le préfixe sommé de i−1 à i.",
          },
          {
            id: "b",
            label: "On vérifie que i augmente de 1.",
            correct: false,
            feedback:
              "Il faut montrer que la propriété sur s reste vraie après l'instruction s ← s + A[i].",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison",
        prompt: "Que donne l'invariant quand la boucle s'arrête ?",
        options: [
          {
            id: "a",
            label: "La boucle sort à i = n + 1, donc s = somme(A[1..(n+1)−1]) = somme(A[1..n]).",
            correct: true,
            feedback:
              "Parfait ! Remplacer i par n + 1 dans l'invariant donne directement tout le tableau.",
          },
          {
            id: "b",
            label: "La boucle sort à i = n, donc s = somme(A[1..n]).",
            correct: false,
            feedback:
              "Attention : si tu remplaces i = n dans A[1..i−1], tu obtiens A[1..n−1] ! Une boucle for i ← 1 to n sort à i = n + 1.",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération i (1 ≤ i ≤ n + 1), la variable s contient la somme des éléments de A[1..i−1].",
      init: "Avant le premier tour (i = 1), A[1..0] est vide donc sa somme vaut 0, et l'instruction s ← 0 assure s = 0.",
      maintenance:
        "Supposons s = somme(A[1..i−1]) au début du tour i. L'instruction s ← s + A[i] ajoute A[i] à s, donc s = somme(A[1..i]), ce qui vérifie l'invariant pour i + 1.",
      termination:
        "La boucle se termine lorsque i = n + 1. Par l'invariant, s = somme(A[1..n]), donc l'algorithme renvoie la somme correcte.",
    },
  },
  {
    id: "max",
    order: "02",
    title: "MAX(A)",
    difficulty: "Base · Facile",
    subtitle: "Boucle commençant à i = 2 parce que max ← A[1] traite déjà la première case.",
    visualMode: "prefix",
    code: [
      "MAX(A)",
      "  max ← A[1]",
      "  for i ← 2 to n do",
      "    if A[i] > max then",
      "      max ← A[i]",
      "  return max",
    ],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque itération i, max contient le plus grand élément de A[1..i−1].",
    sabotages: [
      {
        id: "none",
        label: "Code normal",
        codeHint: "max ← A[1]  et  if A[i] > max",
        summary: "Le maximum part de A[1] et ne change que si on trouve strictement plus grand.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (max ← 20)",
        codeHint: "Ligne 2 changée en : max ← 20",
        summary: "Si tous les éléments sont < 20, max ne correspond à aucun élément du tableau !",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (sans if)",
        codeHint: "On fait toujours max ← A[i] sans comparer",
        summary: "Le mur avance, mais max oublie les valeurs déjà vues à gauche.",
      },
    ],
    getSteps: (sabotage) => {
      const arr = [4, 9, 2, 11, 6];
      if (sabotage === "init") {
        return [
          {
            label: "Initialisation (i = 2)",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "i", value: "2" },
              { name: "max", value: "20" },
            ],
            invariantFormula: "max == max(A[1..1])",
            invariantValue: "20 ≠ 4",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : avant le tour i = 2, A[1..1] = [4] a pour max 4, mais on a mis 20.",
          },
          {
            label: "Début du tour 3",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 2,
            cursorIdx: 3,
            vars: [
              { name: "i", value: "3" },
              { name: "max", value: "20" },
            ],
            invariantFormula: "max == max(A[1..2])",
            invariantValue: "20 ≠ max(4, 9) = 9",
            invariantHolds: false,
            explanation:
              "9 < 20 donc max reste coincé à 20, qui n'existe même pas dans le tableau.",
          },
          {
            label: "Sortie (i = 6)",
            phase: "termination",
            activeLine: 5,
            array: arr,
            doneCount: 5,
            vars: [
              { name: "i", value: "6 (n+1)" },
              { name: "max", value: "20" },
            ],
            invariantFormula: "max == max(A[1..5])",
            invariantValue: "20 ≠ 11",
            invariantHolds: false,
            explanation: "L'algorithme renvoie 20 au lieu de 11.",
          },
        ];
      }

      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (i = 2)",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "i", value: "2" },
              { name: "max", value: "4" },
            ],
            invariantFormula: "max == max(A[1..1])",
            invariantValue: "4 == 4",
            invariantHolds: true,
            explanation: "Initialisation OK : max = A[1] = 4.",
          },
          {
            label: "Début du tour 3",
            phase: "maintenance",
            activeLine: 4,
            array: arr,
            doneCount: 2,
            cursorIdx: 3,
            vars: [
              { name: "i", value: "3" },
              { name: "max", value: "9" },
            ],
            invariantFormula: "max == max(A[1..2])",
            invariantValue: "9 == max(4, 9)",
            invariantHolds: true,
            explanation: "Par chance, 9 > 4 donc max = 9 est juste après i = 2.",
          },
          {
            label: "Début du tour 4",
            phase: "maintenance",
            activeLine: 4,
            array: arr,
            doneCount: 3,
            cursorIdx: 4,
            vars: [
              { name: "i", value: "4" },
              { name: "max", value: "2" },
            ],
            invariantFormula: "max == max(A[1..3])",
            invariantValue: "2 ≠ max(4, 9, 2) = 9",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : sans test if, max est écrasé par A[3] = 2 et on perd le 9 déjà vu !",
          },
          {
            label: "Sortie (i = 6)",
            phase: "termination",
            activeLine: 5,
            array: arr,
            doneCount: 5,
            vars: [
              { name: "i", value: "6 (n+1)" },
              { name: "max", value: "6" },
            ],
            invariantFormula: "max == max(A[1..5])",
            invariantValue: "6 ≠ 11",
            invariantHolds: false,
            explanation:
              "L'algorithme renvoie simplement la dernière case (6) au lieu du max (11).",
          },
        ];
      }

      return [
        {
          label: "Initialisation (i = 2)",
          phase: "init",
          activeLine: 1,
          array: arr,
          doneCount: 1,
          cursorIdx: 2,
          vars: [
            { name: "i", value: "2" },
            { name: "max", value: "4" },
          ],
          invariantFormula: "max == max(A[1..1])",
          invariantValue: "4 == 4",
          invariantHolds: true,
          explanation:
            "La boucle commence à i = 2, donc à l'entrée A[1..1] = [4] est déjà traité. max ← A[1] = 4 est bien le max de A[1..1].",
        },
        {
          label: "Début du tour 3",
          phase: "maintenance",
          activeLine: 4,
          array: arr,
          doneCount: 2,
          cursorIdx: 3,
          vars: [
            { name: "i", value: "3" },
            { name: "max", value: "9" },
          ],
          invariantFormula: "max == max(A[1..2])",
          invariantValue: "9 == max(4, 9)",
          invariantHolds: true,
          explanation: "Au tour 2 : 9 > 4, donc max devient 9. C'est bien le max de A[1..2].",
        },
        {
          label: "Début du tour 4",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 3,
          cursorIdx: 4,
          vars: [
            { name: "i", value: "4" },
            { name: "max", value: "9" },
          ],
          invariantFormula: "max == max(A[1..3])",
          invariantValue: "9 == max(4, 9, 2)",
          invariantHolds: true,
          explanation:
            "Au tour 3 : A[3] = 2 n'est pas > 9, donc max reste 9. L'invariant est conservé sur A[1..3] !",
        },
        {
          label: "Début du tour 5",
          phase: "maintenance",
          activeLine: 4,
          array: arr,
          doneCount: 4,
          cursorIdx: 5,
          vars: [
            { name: "i", value: "5" },
            { name: "max", value: "11" },
          ],
          invariantFormula: "max == max(A[1..4])",
          invariantValue: "11 == max(4, 9, 2, 11)",
          invariantHolds: true,
          explanation: "Au tour 4 : 11 > 9, donc max devient 11, le max de A[1..4].",
        },
        {
          label: "Sortie (i = 6 = n + 1)",
          phase: "termination",
          activeLine: 5,
          array: arr,
          doneCount: 5,
          vars: [
            { name: "i", value: "6 (n+1)" },
            { name: "max", value: "11" },
          ],
          invariantFormula: "max == max(A[1..5])",
          invariantValue: "11 == max(4, 9, 2, 11, 6)",
          invariantHolds: true,
          explanation:
            "Terminaison : au tour 5, 6 < 11 donc max reste 11. À la sortie (i = n + 1 = 6), max = max(A[1..5]).",
        },
      ];
    },
    challenge: {
      prompt:
        "On est juste au début du tour i = 4 de MAX(A). Clique sur la dernière case qui est DÉJÀ prise en compte dans max :",
      array: [5, 12, 7, 15, 3],
      targetIndex: 4,
      mode: "prefix",
      correctBoundary: 3,
      valueQuestion: "Que vaut max à l'entrée du tour i = 4 ?",
      valueChoices: [
        {
          label: "max = 12",
          correct: true,
          feedback:
            "Exact ! Sur A[1..3] = [5, 12, 7], le plus grand est 12. On n'a pas encore lu 15.",
        },
        {
          label: "max = 15",
          correct: false,
          feedback: "Pas encore ! 15 est à l'indice 4, il sera comparé pendant le tour 4.",
        },
        {
          label: "max = 7",
          correct: false,
          feedback: "Non, 7 < 12 donc le test if A[3] > max ne remplace pas 12.",
        },
      ],
      successFeedback:
        "Nickel ! Même quand la boucle démarre à i = 2, la frontière juste avant le tour i reste toujours i − 1.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Que contient max au début de l'itération i (avec for i ← 2 to n) ?",
        options: [
          {
            id: "a",
            label: "max = le maximum des éléments de A[1..i−1]",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "max = le maximum des éléments de A[2..i−1]",
            correct: false,
            feedback: "N'oublie pas A[1] qui a été traité avant la boucle !",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (i = 2)",
        prompt: "Pourquoi est-ce vrai au premier tour i = 2 ?",
        options: [
          {
            id: "a",
            label: "A[1..1] ne contient que A[1], et la ligne 1 a fixé max ← A[1].",
            correct: true,
            feedback: "Tout juste : le max d'un seul élément est cet élément lui-même.",
          },
          {
            id: "b",
            label: "Parce que i = 1 et A[1..0] est vide.",
            correct: false,
            feedback: "Regarde la ligne 2 du code : ici la boucle commence à i = 2, pas à i = 1 !",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Pourquoi l'invariant reste vrai après le if ?",
        options: [
          {
            id: "a",
            label:
              "Comme max = max(A[1..i−1]), après comparaison avec A[i], max vaut max(max(A[1..i−1]), A[i]) = max(A[1..i]).",
            correct: true,
            feedback:
              "Clair et rigoureux : on prend le plus grand entre l'ancien max et le nouvel élément.",
          },
          {
            id: "b",
            label: "Parce que A[i] est toujours plus grand que max.",
            correct: false,
            feedback: "Faux : si A[i] ≤ max, on ne le change pas et max reste le vrai maximum.",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison",
        prompt: "Que se passe-t-il quand la boucle s'arrête ?",
        options: [
          {
            id: "a",
            label: "La boucle sort à i = n + 1, donc max = max(A[1..n]).",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "La boucle sort à i = n − 1.",
            correct: false,
            feedback: "La boucle va jusqu'à n inclus, donc elle s'arrête dès que i atteint n + 1.",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération i (2 ≤ i ≤ n + 1), max contient le plus grand élément de A[1..i−1].",
      init: "Avant le premier tour (i = 2), A[1..1] = ⟨A[1]⟩ et l'instruction max ← A[1] donne bien le maximum de A[1..1].",
      maintenance:
        "Supposons max = max(A[1..i−1]). La condition if met à jour max seulement si A[i] > max ; ainsi max devient max(max(A[1..i−1]), A[i]) = max(A[1..i]), ce qui maintient l'invariant pour i + 1.",
      termination:
        "À la sortie (i = n + 1), l'invariant donne max = max(A[1..n]), donc l'algorithme est correct.",
    },
  },
  {
    id: "insertion",
    order: "03",
    title: "TRI-INSERTION(A)",
    difficulty: "Cours · Chapitre 2",
    subtitle:
      "A[1..j−1] contient les j−1 éléments d'origine triés (même si des plus petits attendent à droite).",
    visualMode: "prefix",
    code: [
      "TRI-INSERTION(A)",
      "  for j ← 2 to n do",
      "    clé ← A[j] ; i ← j − 1",
      "    while i > 0 and A[i] > clé do",
      "      A[i+1] ← A[i] ; i ← i − 1",
      "    A[i+1] ← clé",
    ],
    checkpointAfterLine: 1,
    invariantStatement:
      "Au début de chaque itération j, A[1..j−1] contient les éléments initialement dans A[1..j−1], mais triés.",
    sabotages: [
      {
        id: "none",
        label: "Code normal",
        codeHint: "for j ← 2 to n  et  A[i] > clé",
        summary:
          "On insère A[j] à sa bonne place parmi A[1..j−1] en gardant exactement les mêmes éléments.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (for j ← 3)",
        codeHint: "Ligne 2 changée en : for j ← 3 to n do",
        summary: "On saute j = 2 : dès le départ, A[1..2] = [5, 2] n'est PAS trié !",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (A[i] < clé)",
        codeHint: "Ligne 4 changée en : A[i] < clé",
        summary: "Le while ne décale pas 5 : après j = 2, A[1..2] reste [5, 2] à l'envers !",
      },
    ],
    getSteps: (sabotage) => {
      if (sabotage === "init") {
        return [
          {
            label: "Initialisation cassée (j = 3)",
            phase: "init",
            activeLine: 1,
            array: [5, 2, 4, 6, 1],
            doneCount: 2,
            cursorIdx: 3,
            vars: [{ name: "j", value: "3" }],
            invariantFormula: "A[1..2] doit être trié",
            invariantValue: "[5, 2] n'est PAS trié (5 > 2)",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : en démarrant à j = 3, on suppose que A[1..2] est déjà trié, ce qui est faux pour [5, 2] !",
          },
          {
            label: "Sortie (j = 6)",
            phase: "termination",
            activeLine: 5,
            array: [1, 4, 5, 2, 6],
            doneCount: 5,
            vars: [{ name: "j", value: "6 (n+1)" }],
            invariantFormula: "A[1..5] trié ?",
            invariantValue: "2 reste bloqué → FAUX",
            invariantHolds: false,
            explanation: "Le 5 devant le 2 n'est jamais corrigé proprement.",
          },
        ];
      }

      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (j = 2)",
            phase: "init",
            activeLine: 1,
            array: [5, 2, 4, 6, 1],
            doneCount: 1,
            cursorIdx: 2,
            vars: [{ name: "j", value: "2" }],
            invariantFormula: "A[1..1] = [5] trié",
            invariantValue: "1 seul élément → VRAI",
            invariantHolds: true,
            explanation: "Initialisation OK : A[1..1] = [5] n'a qu'1 case.",
          },
          {
            label: "Début du tour j = 3",
            phase: "maintenance",
            activeLine: 5,
            array: [5, 2, 4, 6, 1],
            doneCount: 2,
            cursorIdx: 3,
            vars: [
              { name: "j", value: "3" },
              { name: "clé", value: "2" },
            ],
            invariantFormula: "A[1..2] trié ?",
            invariantValue: "[5, 2] : 5 > 2 → FAUX !",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : avec A[i] < clé, 5 < 2 est faux donc le while ne tourne pas et 2 reste après 5.",
          },
        ];
      }

      return [
        {
          label: "Initialisation (j = 2)",
          phase: "init",
          activeLine: 1,
          array: [5, 2, 4, 6, 1],
          doneCount: 1,
          cursorIdx: 2,
          vars: [{ name: "j", value: "2" }],
          invariantFormula: "A[1..1] = [5] (éléments d'origine de A[1..1], triés)",
          invariantValue: "1 élément → toujours trié (VRAI)",
          invariantHolds: true,
          explanation:
            "La boucle commence à j = 2 : A[1..1] = [5] n'a qu'un seul élément, il est donc forcément trié.",
        },
        {
          label: "Début du tour j = 3",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 5, 4, 6, 1],
          doneCount: 2,
          cursorIdx: 3,
          vars: [
            { name: "j", value: "3" },
            { name: "inséré", value: "2" },
          ],
          invariantFormula: "A[1..2] = tri([5, 2]) = [2, 5]",
          invariantValue: "[2, 5] trié (même si 1 est encore à droite !) → VRAI",
          invariantHolds: true,
          explanation:
            "Le tour 2 a inséré 2 avant 5. Remarque clé : A[1..2] ne contient pas le 1 (qui est en A[5]), seulement les 2 cases d'origine triées entre elles !",
        },
        {
          label: "Début du tour j = 4",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 4, 5, 6, 1],
          doneCount: 3,
          cursorIdx: 4,
          vars: [
            { name: "j", value: "4" },
            { name: "inséré", value: "4" },
          ],
          invariantFormula: "A[1..3] = tri([5, 2, 4]) = [2, 4, 5]",
          invariantValue: "VRAI",
          invariantHolds: true,
          explanation: "Le tour 3 a décalé 5 et glissé 4 entre 2 et 5.",
        },
        {
          label: "Début du tour j = 5",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 4, 5, 6, 1],
          doneCount: 4,
          cursorIdx: 5,
          vars: [
            { name: "j", value: "5" },
            { name: "inséré", value: "6 (déjà en place)" },
          ],
          invariantFormula: "A[1..4] = [2, 4, 5, 6]",
          invariantValue: "VRAI",
          invariantHolds: true,
          explanation: "6 ≥ 5 donc aucun décalage : A[1..4] reste trié. Prochaine case : A[5] = 1.",
        },
        {
          label: "Sortie (j = 6 = n + 1)",
          phase: "termination",
          activeLine: 5,
          array: [1, 2, 4, 5, 6],
          doneCount: 5,
          vars: [{ name: "j", value: "6 (n+1)" }],
          invariantFormula: "A[1..5] = éléments d'origine de A[1..5], triés",
          invariantValue: "[1, 2, 4, 5, 6] → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : la boucle sort à j = n + 1 = 6. A[1..5] contient tous les éléments d'origine de A, triés.",
        },
      ];
    },
    challenge: {
      prompt:
        "TRI-INSERTION arrive au début du tour j = 4 sur un tableau parti de [8, 3, 6, 1, 9]. Clique sur la dernière case déjà triée à gauche du mur :",
      array: [3, 6, 8, 1, 9],
      targetIndex: 4,
      mode: "prefix",
      correctBoundary: 3,
      valueQuestion:
        "Pourquoi A[1..3] vaut-il [3, 6, 8] (et pas [1, 3, 6]) au début du tour j = 4 ?",
      valueChoices: [
        {
          label:
            "Parce que TRI-INSERTION ne trie que les éléments d'origine de A[1..j−1] (le 1 est encore à droite)",
          correct: true,
          feedback:
            "Exact ! C'est LA différence entre TRI-INSERTION et TRISEL : ici A[1..j−1] contient les cases d'origine de 1..j−1, pas les plus petits de tout le tableau.",
        },
        {
          label: "C'est une erreur, le 1 devrait déjà être en A[1]",
          correct: false,
          feedback:
            "Non ! Le 1 est en A[4] : il ne sera inséré à gauche que pendant le tour j = 4.",
        },
      ],
      successFeedback:
        "Parfait ! Tu viens de maîtriser la nuance exacte entre l'invariant de TRI-INSERTION et celui de TRISEL.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Que contient A[1..j−1] au début du tour j ?",
        options: [
          {
            id: "a",
            label: "Les éléments d'origine de A[1..j−1], triés par ordre croissant.",
            correct: true,
            feedback:
              "Exact ! Attention à ne pas confondre avec « les j−1 plus petits de tout A ».",
          },
          {
            id: "b",
            label: "Les j−1 plus petits éléments de tout le tableau A, triés.",
            correct: false,
            feedback:
              "Non, ça c'est l'invariant de TRISEL ! En tri par insertion, un petit élément peut attendre à la fin.",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (j = 2)",
        prompt: "Pourquoi l'invariant est-il vrai pour j = 2 ?",
        options: [
          {
            id: "a",
            label: "A[1..1] ne contient qu'un seul élément (A[1]), donc il est trivialement trié.",
            correct: true,
            feedback: "Impeccable : un tableau à 1 case est toujours trié.",
          },
          {
            id: "b",
            label: "Parce que A[1..0] est vide.",
            correct: false,
            feedback: "Ici la boucle for commence à j = 2, pas à j = 1 !",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Que fait le corps de la boucle pour j ?",
        options: [
          {
            id: "a",
            label:
              "La boucle while décale vers la droite les éléments > A[j] et place A[j] dans le trou, donc A[1..j] contient les éléments d'origine de 1..j triés.",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "On échange A[j] avec le minimum de A[j..n].",
            correct: false,
            feedback: "Ça c'est TRISEL, pas TRI-INSERTION !",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison (j = n + 1)",
        prompt: "Que donne l'invariant à la sortie de la boucle ?",
        options: [
          {
            id: "a",
            label:
              "La boucle sort à j = n + 1, donc A[1..n] contient tous les éléments d'origine de A, triés.",
            correct: true,
            feedback: "Tout juste !",
          },
          {
            id: "b",
            label: "La boucle sort à j = n.",
            correct: false,
            feedback: "La boucle va jusqu'à n inclus (to n), donc elle sort à j = n + 1.",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération j de la boucle for (2 ≤ j ≤ n + 1), le sous-tableau A[1..j−1] contient les éléments initialement dans A[1..j−1], triés par ordre croissant.",
      init: "Avant le premier tour (j = 2), A[1..1] ne contient que l'élément d'origine A[1] : un seul élément est toujours trié.",
      maintenance:
        "Supposons l'invariant vrai au début du tour j. La boucle while décale d'une position vers la droite les éléments de A[1..j−1] strictement supérieurs à clé = A[j], puis insère clé à la position i + 1. Ainsi A[1..j] contient les éléments d'origine de A[1..j] triés, ce qui prouve l'invariant pour j + 1.",
      termination:
        "La boucle se termine lorsque j = n + 1. D'après l'invariant, A[1..n] contient les éléments d'origine de A[1..n], triés.",
    },
  },
  {
    id: "trisel",
    order: "04",
    title: "TRISEL(A) — Examen TD1",
    difficulty: "TD1 · Exercice 1",
    subtitle: "Pourquoi le mur j sépare les j−1 plus petits triés, et pourquoi on s'arrête à n−1.",
    visualMode: "prefix",
    code: [
      "TRISEL(A)",
      "  for j ← 1 to n − 1 do",
      "    min ← j",
      "    for i ← j + 1 to n do",
      "      if A[i] < A[min] then min ← i",
      "    échanger A[j] et A[min]",
    ],
    checkpointAfterLine: 1,
    invariantStatement:
      "Au début de chaque itération j, A[1..j−1] contient les j−1 plus petits éléments de A, triés par ordre croissant.",
    sabotages: [
      {
        id: "none",
        label: "Code normal",
        codeHint: "A[i] < A[min]  et  for j ← 1 to n − 1",
        summary: "À chaque tour, le plus petit de droite traverse le mur et verrouille la case j.",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (A[i] > A[min])",
        codeHint: "On échange le signe < par > dans le if",
        summary:
          "On met le PLUS GRAND à gauche au lieu du plus petit : l'invariant casse dès j = 2.",
      },
      {
        id: "termination",
        label: "Casser la Terminaison (to n − 2)",
        codeHint: "for j ← 1 to n − 2 do",
        summary:
          "Il reste 2 cases non triées à droite à la sortie : la dernière n'est pas forcée d'être la plus grande !",
      },
    ],
    getSteps: (sabotage) => {
      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (j = 1)",
            phase: "init",
            activeLine: 1,
            array: [8, 3, 6, 2, 5],
            doneCount: 0,
            cursorIdx: 1,
            vars: [{ name: "j", value: "1" }],
            invariantFormula: "A[1..0] = 0 plus petits triés",
            invariantValue: "Zone verte vide → VRAI",
            invariantHolds: true,
            explanation: "Avant le tour 1, A[1..0] est vide : toujours vrai.",
          },
          {
            label: "Début du tour 2",
            phase: "maintenance",
            activeLine: 5,
            array: [8, 3, 6, 2, 5],
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "j", value: "2" },
              { name: "échangé", value: "max = 8" },
            ],
            invariantFormula: "A[1..1] doit contenir le plus petit (2)",
            invariantValue: "A[1] = 8 ≠ 2",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : avec >, la boucle interne a gardé 8 (le maximum !) au lieu de 2.",
          },
        ];
      }

      if (sabotage === "termination") {
        return [
          {
            label: "Initialisation (j = 1)",
            phase: "init",
            activeLine: 1,
            array: [8, 3, 6, 2, 5],
            doneCount: 0,
            cursorIdx: 1,
            vars: [{ name: "j", value: "1" }],
            invariantFormula: "A[1..0] vide",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "Départ normal.",
          },
          {
            label: "Début du tour 2",
            phase: "maintenance",
            activeLine: 5,
            array: [2, 3, 6, 8, 5],
            doneCount: 1,
            cursorIdx: 2,
            vars: [{ name: "j", value: "2" }],
            invariantFormula: "A[1..1] = [2]",
            invariantValue: "1er plus petit trié → VRAI",
            invariantHolds: true,
            explanation: "2 a été placé en A[1].",
          },
          {
            label: "Début du tour 3",
            phase: "maintenance",
            activeLine: 5,
            array: [2, 3, 6, 8, 5],
            doneCount: 2,
            cursorIdx: 3,
            vars: [{ name: "j", value: "3" }],
            invariantFormula: "A[1..2] = [2, 3]",
            invariantValue: "2 plus petits triés → VRAI",
            invariantHolds: true,
            explanation: "3 reste en A[2].",
          },
          {
            label: "Sortie trop tôt (j = 4 = n − 1)",
            phase: "termination",
            activeLine: 1,
            array: [2, 3, 5, 8, 6],
            doneCount: 3,
            cursorIdx: 4,
            vars: [{ name: "j", value: "4 (n−1)" }],
            invariantFormula: "A[1..3] = [2, 3, 5], mais reste [8, 6] !",
            invariantValue: "8 > 6 : le tableau n'est PAS trié",
            invariantHolds: false,
            explanation:
              "Terminaison CASSÉE : on s'arrête avec A[4..5] = [8, 6] non triés ! Il fallait aller jusqu'à j = n − 1 pour qu'il ne reste qu'1 seul élément à droite.",
          },
        ];
      }

      return [
        {
          label: "Initialisation (j = 1)",
          phase: "init",
          activeLine: 1,
          array: [8, 3, 6, 2, 5],
          doneCount: 0,
          cursorIdx: 1,
          vars: [{ name: "j", value: "1" }],
          invariantFormula: "A[1..0] = 0 plus petits éléments, triés",
          invariantValue: "Vide → trivialement VRAI",
          invariantHolds: true,
          explanation:
            "Au début du tour j = 1, le mur est à 0. Aucune case n'est encore verrouillée dans la zone verte.",
        },
        {
          label: "Début du tour 2",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 3, 6, 8, 5],
          doneCount: 1,
          cursorIdx: 2,
          vars: [
            { name: "j", value: "2" },
            { name: "min trouvé", value: "2 (↔ 8)" },
          ],
          invariantFormula: "A[1..1] = [2]",
          invariantValue: "Le plus petit élément est en place → VRAI",
          invariantHolds: true,
          explanation:
            "Le tour 1 a cherché le min dans A[1..5] (c'est 2) et l'a échangé avec A[1]. Maintenant A[1..1] est verrouillé !",
        },
        {
          label: "Début du tour 3",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 3, 6, 8, 5],
          doneCount: 2,
          cursorIdx: 3,
          vars: [
            { name: "j", value: "3" },
            { name: "min trouvé", value: "3 (déjà en place)" },
          ],
          invariantFormula: "A[1..2] = [2, 3]",
          invariantValue: "2 plus petits triés → VRAI",
          invariantHolds: true,
          explanation:
            "Le tour 2 a trouvé le min de A[2..5] (c'est 3 ≥ 2). A[1..2] est maintenant trié et plus petit que tout le reste.",
        },
        {
          label: "Début du tour 4",
          phase: "maintenance",
          activeLine: 5,
          array: [2, 3, 5, 8, 6],
          doneCount: 3,
          cursorIdx: 4,
          vars: [
            { name: "j", value: "4" },
            { name: "min trouvé", value: "5 (↔ 6)" },
          ],
          invariantFormula: "A[1..3] = [2, 3, 5]",
          invariantValue: "3 plus petits triés → VRAI",
          invariantHolds: true,
          explanation:
            "Le tour 3 a pris 5 dans A[3..5] et l'a échangé avec A[3]. Remarque : on ne touche JAMAIS plus à la zone verte.",
        },
        {
          label: "Sortie (j = 5 = n)",
          phase: "termination",
          activeLine: 1,
          array: [2, 3, 5, 6, 8],
          doneCount: 4,
          cursorIdx: 5,
          vars: [{ name: "j", value: "5 (n)" }],
          invariantFormula: "A[1..4] = [2, 3, 5, 6] + dernier A[5] = 8",
          invariantValue: "Tout A[1..5] est trié → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : la boucle for j ← 1 to n − 1 sort à j = n = 5. A[1..4] a les 4 plus petits triés, donc la seule case restante A[5] = 8 est forcément le max !",
        },
      ];
    },
    challenge: {
      prompt:
        "TRISEL est au début du tour j = 3 sur un tableau de 5 cases. Clique sur la dernière case déjà triée et verrouillée :",
      array: [1, 4, 9, 7, 5],
      targetIndex: 3,
      mode: "prefix",
      correctBoundary: 2,
      valueQuestion: "Pourquoi sait-on que A[3] = 5 après le tour 3 sera ≥ A[2] = 4 ?",
      valueChoices: [
        {
          label: "Parce que A[1..2] contient déjà les 2 plus petits éléments de tout le tableau",
          correct: true,
          feedback:
            "Exact ! C'est pour ça qu'on doit écrire « les j−1 PLUS PETITS éléments » dans l'invariant, pas juste « triés » !",
        },
        {
          label: "Par hasard sur cet exemple",
          correct: false,
          feedback: "Non, c'est garanti par la définition même de l'invariant !",
        },
      ],
      successFeedback:
        "Parfait ! C'est un détail clé de l'examen : pour TRISEL, il faut dire « les j−1 plus petits éléments, triés », sinon rien ne prouve que le prochain élément est plus grand que les précédents.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Quelle propriété est vraie sur A[1..j−1] au début du tour j ?",
        options: [
          {
            id: "a",
            label: "A[1..j−1] contient les j−1 plus petits éléments de A, triés.",
            correct: true,
            feedback:
              "Exact ! Les deux morceaux (« plus petits » + « triés ») sont indispensables.",
          },
          {
            id: "b",
            label: "A[1..j−1] est simplement trié.",
            correct: false,
            feedback:
              "Piège fréquent ! [8, 9] est trié, mais si 2 reste à droite dans A[3..n], l'algorithme aura faux ! Il faut préciser « les j−1 plus petits ».",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (j = 1)",
        prompt: "Que vaut A[1..j−1] pour j = 1 ?",
        options: [
          {
            id: "a",
            label: "A[1..0] est vide : il contient trivialement les 0 plus petits éléments triés.",
            correct: true,
            feedback: "Impeccable.",
          },
          {
            id: "b",
            label: "A[1] est déjà le plus petit.",
            correct: false,
            feedback: "Pas encore ! On n'a fait aucun échange au départ.",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Que fait un tour j ?",
        options: [
          {
            id: "a",
            label:
              "On trouve le min de A[j..n] (≥ tous ceux de A[1..j−1]) et on le met en A[j], donc A[1..j] a les j plus petits triés.",
            correct: true,
            feedback: "Parfait !",
          },
          {
            id: "b",
            label: "On décale A[j] vers la gauche jusqu'à sa place.",
            correct: false,
            feedback: "Ça c'est le tri par insertion, pas TRISEL !",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison (j = n)",
        prompt: "Pourquoi la boucle peut-elle s'arrêter à n − 1 (sortie à j = n) ?",
        options: [
          {
            id: "a",
            label:
              "A[1..n−1] contient les n−1 plus petits triés, donc le seul élément restant A[n] est forcément le plus grand.",
            correct: true,
            feedback: "Exact ! C'est exactement ce que le correcteur cherche sur ta copie.",
          },
          {
            id: "b",
            label: "Parce que A[n] n'est pas comparé.",
            correct: false,
            feedback:
              "Ce n'est pas une justification mathématique complète : appuie-toi sur INV(n).",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération j de la boucle externe, A[1..j−1] contient les j−1 plus petits éléments de A, triés par ordre croissant.",
      init: "Pour j = 1, A[1..0] est vide : il contient trivialement les 0 plus petits éléments, triés.",
      maintenance:
        "Supposons INV(j) vraie. La boucle interne trouve l'indice min du plus petit élément de A[j..n], qui est ≥ à tous ceux de A[1..j−1]. Après échange avec A[j], A[1..j] contient les j plus petits éléments triés. INV(j+1) est vraie.",
      termination:
        "La boucle sort à j = n. Par INV(n), A[1..n−1] contient les n−1 plus petits éléments triés ; A[n] est donc nécessairement le plus grand et A[1..n] est entièrement trié.",
    },
  },
  {
    id: "rechseq",
    order: "05",
    title: "RECH-SEQ(L, X) — TD2",
    difficulty: "TD2 · Exercice 2.7.4",
    subtitle:
      "Boucle while : au début de chaque test, toutes les cases L[1..j−1] à gauche du mur sont ≠ X.",
    visualMode: "prefix",
    code: [
      "RECH-SEQ(L, X)",
      "  j ← 1",
      "  while (j ≤ n) ∧ (L[j] ≠ X) do",
      "    j ← j + 1",
      "  if j > n then return 0",
      "  return j",
    ],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque vérification du while, 1 ≤ j ≤ n + 1 et X n'appartient pas au sous-tableau L[1..j−1].",
    sabotages: [
      {
        id: "none",
        label: "Code normal (chercher X = 7)",
        codeHint: "j ← 1  et  while (j ≤ n) ∧ (L[j] ≠ X)",
        summary: "On avance tant que L[j] ≠ X ; à gauche du mur, aucune case ne vaut X.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (j ← 2)",
        codeHint: "Ligne 2 changée en : j ← 2 (on cherche X = 8)",
        summary:
          "L[1] = 8 n'a jamais été testé ! L'invariant « X ∉ L[1..1] » est faux dès le départ.",
      },
      {
        id: "termination",
        label: "Casser la Terminaison (j < n)",
        codeHint: "Ligne 3 changée en : while (j < n) ∧ (L[j] ≠ X) (X = 11)",
        summary: "La boucle sort à j = 5 = n sans avoir testé la dernière case L[5] = 11 !",
      },
    ],
    getSteps: (sabotage) => {
      const arr = [8, 4, 15, 7, 11];
      if (sabotage === "init") {
        return [
          {
            label: "Initialisation cassée (j = 2)",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 1,
            cursorIdx: 2,
            vars: [
              { name: "X cherché", value: "8" },
              { name: "j", value: "2" },
            ],
            invariantFormula: "8 ∉ L[1..1] ?",
            invariantValue: "L[1] = 8 ! Donc 8 ∈ L[1..1] → FAUX !",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : avec j ← 2, on prétend avoir déjà vérifié L[1..1] = [8], alors que 8 était justement en L[1] !",
          },
          {
            label: "Sortie (j = 6)",
            phase: "termination",
            activeLine: 4,
            array: arr,
            doneCount: 5,
            vars: [
              { name: "X cherché", value: "8" },
              { name: "retour", value: "0 (absent !)" },
            ],
            invariantFormula: "8 ∉ L[1..5] ?",
            invariantValue: "FAUX : 8 était en position 1 !",
            invariantHolds: false,
            explanation:
              "L'algorithme renvoie 0 (introuvable) alors que 8 se trouvait dès la première case.",
          },
        ];
      }

      if (sabotage === "termination") {
        return [
          {
            label: "Initialisation (j = 1)",
            phase: "init",
            activeLine: 1,
            array: arr,
            doneCount: 0,
            cursorIdx: 1,
            vars: [
              { name: "X cherché", value: "11" },
              { name: "j", value: "1" },
            ],
            invariantFormula: "11 ∉ L[1..0]",
            invariantValue: "Vide → VRAI",
            invariantHolds: true,
            explanation: "Avant le test 1, L[1..0] est vide.",
          },
          {
            label: "Début du test j = 4",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            doneCount: 3,
            cursorIdx: 4,
            vars: [
              { name: "X cherché", value: "11" },
              { name: "j", value: "4" },
            ],
            invariantFormula: "11 ∉ L[1..3] = [8, 4, 15]",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "Les 3 premières cases ont été vérifiées ≠ 11.",
          },
          {
            label: "Sortie trop tôt (j = 5 = n)",
            phase: "termination",
            activeLine: 4,
            array: arr,
            doneCount: 4,
            cursorIdx: 5,
            vars: [
              { name: "X cherché", value: "11" },
              { name: "j", value: "5 (= n)" },
            ],
            invariantFormula: "11 ∉ L[1..4], mais L[5] = 11 non testé !",
            invariantValue: "FAUX si on s'arrête sans tester L[5]",
            invariantHolds: false,
            explanation:
              "Terminaison CASSÉE : avec j < n, la boucle s'arrête dès j = 5 sans jamais vérifier L[5] = 11 !",
          },
        ];
      }

      return [
        {
          label: "Initialisation (j = 1)",
          phase: "init",
          activeLine: 1,
          array: arr,
          doneCount: 0,
          cursorIdx: 1,
          vars: [
            { name: "X cherché", value: "7" },
            { name: "j", value: "1" },
          ],
          invariantFormula: "7 ∉ L[1..0]",
          invariantValue: "Zone verte vide → trivialement VRAI",
          invariantHolds: true,
          explanation:
            "Avant d'entrer dans le while, j ← 1 : aucune case L[1..0] n'a encore été vérifiée, donc 7 ∉ L[1..0] est vrai.",
        },
        {
          label: "Test au début de j = 2",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 1,
          cursorIdx: 2,
          vars: [
            { name: "X cherché", value: "7" },
            { name: "j", value: "2" },
          ],
          invariantFormula: "7 ∉ L[1..1] = [8]",
          invariantValue: "8 ≠ 7 → VRAI",
          invariantHolds: true,
          explanation:
            "Au tour 1, on a vérifié L[1] = 8 ≠ 7 puis fait j ← 2. Le mur avance à droite de 8.",
        },
        {
          label: "Test au début de j = 3",
          phase: "maintenance",
          activeLine: 3,
          array: arr,
          doneCount: 2,
          cursorIdx: 3,
          vars: [
            { name: "X cherché", value: "7" },
            { name: "j", value: "3" },
          ],
          invariantFormula: "7 ∉ L[1..2] = [8, 4]",
          invariantValue: "8, 4 ≠ 7 → VRAI",
          invariantHolds: true,
          explanation: "L[2] = 4 ≠ 7, donc j devient 3 et L[1..2] est entièrement éliminé.",
        },
        {
          label: "Test au début de j = 4 (trouvé !)",
          phase: "termination",
          activeLine: 5,
          array: arr,
          doneCount: 3,
          cursorIdx: 4,
          vars: [
            { name: "X cherché", value: "7" },
            { name: "j", value: "4 (L[4] = 7)" },
          ],
          invariantFormula: "7 ∉ L[1..3] et L[4] = 7 (ou j = n+1 si absent)",
          invariantValue: "Renvoie 4 (1re occurrence exacte) → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : ici L[4] = 7 arrête le while et l'algorithme renvoie 4. Et si 7 était absent, la boucle sortirait à j = n + 1 = 6 avec 7 ∉ L[1..5] et renverrait 0.",
        },
      ];
    },
    challenge: {
      prompt:
        "On cherche X = 9 dans L = [4, 12, 3, 9, 6]. Pause juste au test du while pour j = 4 (avant de comparer L[4] avec 9). Clique sur la dernière case DÉJÀ vérifiée (≠ 9) à gauche du mur :",
      array: [4, 12, 3, 9, 6],
      targetIndex: 4,
      mode: "prefix",
      correctBoundary: 3,
      valueQuestion: "Que garantit exactement l'invariant à cet instant (j = 4) ?",
      valueChoices: [
        {
          label: "9 ∉ L[1..3] (les 3 premières cases ont été éliminées)",
          correct: true,
          feedback: "Exact ! On vient de vérifier 4, 12 et 3. On n'a pas encore testé L[4] = 9.",
        },
        {
          label: "9 ∉ L[1..4]",
          correct: false,
          feedback: "Faux : L[4] vaut justement 9 et n'a pas encore été comparé !",
        },
      ],
      successFeedback:
        "Parfait ! Sur une boucle while de recherche, le mur sépare tout ce qu'on a déjà éliminé (L[1..j−1]) de la case L[j] qu'on s'apprête à tester.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Quelle propriété est vraie à chaque test du while ?",
        options: [
          {
            id: "a",
            label: "1 ≤ j ≤ n + 1 et X n'appartient pas à L[1..j−1].",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "X appartient à L[1..j−1].",
            correct: false,
            feedback: "Au contraire : tant que le while continue, on n'a pas encore trouvé X !",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (j = 1)",
        prompt: "Pourquoi est-ce vrai avant le premier test ?",
        options: [
          {
            id: "a",
            label: "j ← 1 donc L[1..0] est vide : il ne contient évidemment pas X.",
            correct: true,
            feedback: "Impeccable.",
          },
          {
            id: "b",
            label: "Parce que L[1] ≠ X.",
            correct: false,
            feedback: "On n'a pas encore regardé L[1] avant d'entrer dans le test du while !",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Si on entre dans le corps (j ≤ n et L[j] ≠ X), que fait j ← j + 1 ?",
        options: [
          {
            id: "a",
            label: "Comme X ∉ L[1..j−1] et L[j] ≠ X, on obtient X ∉ L[1..j] pour le test suivant.",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "On trie la liste L.",
            correct: false,
            feedback: "RechSeq ne modifie jamais la liste L.",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison",
        prompt: "Pourquoi les deux sorties possibles donnent-elles la bonne réponse ?",
        options: [
          {
            id: "a",
            label:
              "Soit j = n + 1 (donc X ∉ L[1..n] et on renvoie 0), soit j ≤ n avec L[j] = X (1re occurrence renvoyée).",
            correct: true,
            feedback: "Clair et complet !",
          },
          {
            id: "b",
            label: "La boucle s'arrête toujours à j = n + 1.",
            correct: false,
            feedback: "Non, si X est trouvé en route, on sort du while dès que L[j] = X !",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque vérification de la condition while, on a 1 ≤ j ≤ n + 1 et X n'appartient pas au sous-tableau L[1..j−1].",
      init: "Avant le premier test, j ← 1 et L[1..0] est vide : X n'appartient trivialement pas à L[1..0].",
      maintenance:
        "Si la boucle entre dans son corps, alors j ≤ n et L[j] ≠ X. En combinant avec X ∉ L[1..j−1], on a X ∉ L[1..j], donc après j ← j + 1 l'invariant reste vrai.",
      termination:
        "Si le while s'arrête car j > n, alors j = n + 1 et l'invariant donne X ∉ L[1..n] : retourner 0 est exact. Sinon, j ≤ n et L[j] = X (avec X ∉ L[1..j−1]), donc j est bien la première position de X.",
    },
  },
  {
    id: "tas",
    order: "06",
    title: "TriTas(A) — Examen TD2",
    difficulty: "TD2 · Exercice 2.7.3",
    subtitle:
      "Boucle à l'envers (i ← n downto 2) : un tas-max à gauche du mur, une zone triée à droite.",
    visualMode: "suffix-heap",
    code: [
      "TriTas(A)",
      "  Construire-Tas(A)",
      "  for i ← n downto 2 do",
      "    échanger A[1] et A[i]",
      "    Entasser-Max(A, 1, i − 1)",
    ],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque itération i, A[1..i] est un tas-max des i plus petits éléments et A[i+1..n] contient les n−i plus grands éléments triés.",
    sabotages: [
      {
        id: "none",
        label: "Code normal",
        codeHint: "Construire-Tas(A)  et  Entasser-Max(A, 1, i−1)",
        summary:
          "Le maximum du tas A[1] passe derrière le mur à droite, puis on répare le tas restant.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (sans Construire-Tas)",
        codeHint: "On démarre directement sur [7, 13, 20, 8, 25]",
        summary: "Sans Construire-Tas, A[1..n] n'est pas un tas-max à l'entrée (7 < 25) !",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (sans Entasser-Max)",
        codeHint: "On supprime Entasser-Max(A, 1, i − 1)",
        summary:
          "Après l'échange avec A[1], la petite feuille reste coincée à la racine et casse le tas.",
      },
    ],
    getSteps: (sabotage) => {
      if (sabotage === "init") {
        return [
          {
            label: "Initialisation cassée (i = 5)",
            phase: "init",
            activeLine: 1,
            array: [7, 13, 20, 8, 25],
            heapEnd: 5,
            cursorIdx: 1,
            vars: [
              { name: "i", value: "5" },
              { name: "A[1]", value: "7" },
            ],
            invariantFormula: "A[1..5] est un tas-max ?",
            invariantValue: "A[1]=7 < A[3]=20 → PAS un tas-max (FAUX)",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : sans Construire-Tas, A[1] = 7 n'est pas le maximum ! Au premier échange on va mettre 7 à la fin au lieu de 25.",
          },
          {
            label: "Début de i = 4",
            phase: "maintenance",
            activeLine: 3,
            array: [20, 13, 25, 8, 7],
            heapEnd: 4,
            vars: [
              { name: "i", value: "4" },
              { name: "zone triée", value: "[7]" },
            ],
            invariantFormula: "A[5..5] contient le plus grand ?",
            invariantValue: "7 n'est pas le plus grand (25 est à gauche) → FAUX",
            invariantHolds: false,
            explanation: "Le plus petit (7) a été envoyé dans la zone finale des plus grands.",
          },
        ];
      }

      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (i = 5)",
            phase: "init",
            activeLine: 1,
            array: [25, 13, 20, 8, 7],
            heapEnd: 5,
            cursorIdx: 1,
            vars: [
              { name: "i", value: "5" },
              { name: "A[1]", value: "25" },
            ],
            invariantFormula: "A[1..5] tas-max, A[6..5] vide",
            invariantValue: "25 ≥ 13, 20 et 13 ≥ 8, 7 → VRAI",
            invariantHolds: true,
            explanation: "Initialisation OK : Construire-Tas a produit un tas-max valide.",
          },
          {
            label: "Début de i = 4 (bug !)",
            phase: "maintenance",
            activeLine: 3,
            array: [7, 13, 20, 8, 25],
            heapEnd: 4,
            cursorIdx: 1,
            vars: [
              { name: "i", value: "4" },
              { name: "A[1]", value: "7 (non réparé !)" },
            ],
            invariantFormula: "A[1..4] est un tas-max ?",
            invariantValue: "A[1]=7 < A[3]=20 → FAUX !",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : sans Entasser-Max, 7 reste à la racine A[1]. Le prochain échange enverrait 7 à A[4] au lieu de 20 !",
          },
        ];
      }

      return [
        {
          label: "Initialisation (i = 5)",
          phase: "init",
          activeLine: 1,
          array: [25, 13, 20, 8, 7],
          heapEnd: 5,
          cursorIdx: 1,
          vars: [
            { name: "i", value: "5" },
            { name: "Tas A[1..5]", value: "racine = 25" },
          ],
          invariantFormula: "A[1..5] tas-max, A[6..5] vide",
          invariantValue: "25 ≥ 13, 20 et 13 ≥ 8, 7 → VRAI",
          invariantHolds: true,
          explanation:
            "Construire-Tas assure que A[1..5] est un tas-max. À droite du mur, A[6..5] est vide (début > fin). L'invariant est vrai à i = n = 5.",
        },
        {
          label: "Début du tour i = 4",
          phase: "maintenance",
          activeLine: 4,
          array: [20, 13, 7, 8, 25],
          heapEnd: 4,
          cursorIdx: 1,
          vars: [
            { name: "i", value: "4" },
            { name: "sorti", value: "25 → A[5]" },
          ],
          invariantFormula: "A[1..4] tas-max, A[5..5] = [25]",
          invariantValue: "20 ≥ 13, 7 ; zone droite [25] triée → VRAI",
          invariantHolds: true,
          explanation:
            "On a échangé A[1]=25 avec A[5]=7, puis Entasser-Max(A, 1, 4) a remonté 20 en A[1]. Le mur recule d'une case vers la gauche !",
        },
        {
          label: "Début du tour i = 3",
          phase: "maintenance",
          activeLine: 4,
          array: [13, 8, 7, 20, 25],
          heapEnd: 3,
          cursorIdx: 1,
          vars: [
            { name: "i", value: "3" },
            { name: "sorti", value: "20 → A[4]" },
          ],
          invariantFormula: "A[1..3] tas-max, A[4..5] = [20, 25]",
          invariantValue: "13 ≥ 8, 7 ; zone droite [20, 25] triée → VRAI",
          invariantHolds: true,
          explanation:
            "20 est passé derrière le mur à droite, et Entasser-Max(A, 1, 3) a réparé le tas sur A[1..3].",
        },
        {
          label: "Début du tour i = 2",
          phase: "maintenance",
          activeLine: 4,
          array: [8, 7, 13, 20, 25],
          heapEnd: 2,
          cursorIdx: 1,
          vars: [
            { name: "i", value: "2" },
            { name: "sorti", value: "13 → A[3]" },
          ],
          invariantFormula: "A[1..2] tas-max, A[3..5] = [13, 20, 25]",
          invariantValue: "8 ≥ 7 ; zone droite [13, 20, 25] triée → VRAI",
          invariantHolds: true,
          explanation: "13 est placé en A[3], il ne reste plus que 2 éléments dans le tas [8, 7].",
        },
        {
          label: "Sortie (i = 1)",
          phase: "termination",
          activeLine: 3,
          array: [7, 8, 13, 20, 25],
          heapEnd: 1,
          vars: [{ name: "i", value: "1" }],
          invariantFormula: "A[2..5] = [8, 13, 20, 25] trié, A[1] = 7 (le plus petit)",
          invariantValue: "Tout A[1..5] = [7, 8, 13, 20, 25] est trié → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : la boucle for i ← n downto 2 s'arrête à i = 1. A[2..5] a les 4 plus grands triés et A[1] = 7 est le plus petit : tout le tableau est trié !",
        },
      ];
    },
    challenge: {
      prompt:
        "TriTas est au début du tour i = 3 sur [13, 8, 7, 20, 25] (le tas est à gauche, la zone triée grandit à droite). Clique sur la PREMIÈRE case de la zone déjà triée A[i+1..n] :",
      array: [13, 8, 7, 20, 25],
      targetIndex: 3,
      mode: "suffix-heap",
      correctBoundary: 4,
      valueQuestion: "Pourquoi sait-on que A[1] = 13 est ≤ aux éléments déjà dans A[4..5] ?",
      valueChoices: [
        {
          label:
            "Parce que l'invariant garantit que A[1..3] contient les 3 PLUS PETITS éléments de A",
          correct: true,
          feedback:
            "Exact ! A[1] est le max des 3 plus petits, donc il est forcément ≤ aux 2 plus grands déjà rangés dans A[4..5].",
        },
        {
          label: "Parce que Entasser-Max trie tout le tableau",
          correct: false,
          feedback: "Non, Entasser-Max ne remet qu'un tas en ordre, il ne trie pas tout.",
        },
      ],
      successFeedback:
        "Bravo ! Pour TriTas, le mur se déplace de droite à gauche : tas A[1..i] à gauche, zone triée A[i+1..n] à droite.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Relier les deux zones (donné en TD2)",
        prompt: "Quelle propriété décrit le tableau au début du tour i ?",
        options: [
          {
            id: "a",
            label:
              "A[1..i] est un tas-max des i plus petits éléments ; A[i+1..n] contient les n−i plus grands triés.",
            correct: true,
            feedback: "Exact : c'est exactement l'invariant donné dans le TD2.",
          },
          {
            id: "b",
            label: "A[1..i] est déjà trié et A[i+1..n] est un tas-max.",
            correct: false,
            feedback:
              "C'est l'inverse ! On extrait le max à la racine A[1] pour le poser à la fin A[i].",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (i = n)",
        prompt: "Pourquoi l'invariant est vrai avant le tour i = n ?",
        options: [
          {
            id: "a",
            label: "Construire-Tas(A) rend A[1..n] tas-max, et A[n+1..n] est vide.",
            correct: true,
            feedback: "Impeccable !",
          },
          {
            id: "b",
            label: "Parce que A[1..0] est vide.",
            correct: false,
            feedback: "Ici i part de n vers le bas, donc c'est A[n+1..n] qui est vide !",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Comment justifier le passage de i à i − 1 ?",
        options: [
          {
            id: "a",
            label:
              "A[1] (max des i plus petits) passe en A[i], rendant A[i..n] trié ; puis Entasser-Max(A, 1, i−1) répare le tas A[1..i−1].",
            correct: true,
            feedback:
              "Parfait ! Chaque ligne du corps correspond exactement à une moitié du tableau.",
          },
          {
            id: "b",
            label: "On rappelle Construire-Tas à chaque tour.",
            correct: false,
            feedback: "Faux, on appelle seulement Entasser-Max sur la racine (O(log n)).",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison (i = 1)",
        prompt: "Que vaut le tableau quand la boucle s'arrête à i = 1 ?",
        options: [
          {
            id: "a",
            label:
              "A[2..n] contient les n−1 plus grands triés et A[1] est le plus petit : A[1..n] est trié.",
            correct: true,
            feedback: "Exact !",
          },
          {
            id: "b",
            label: "La boucle sort à i = 0.",
            correct: false,
            feedback: "La boucle fait downto 2, donc elle s'arrête quand i = 1.",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération i de la boucle for, A[1..i] est un tas-max contenant les i plus petits éléments de A, et A[i+1..n] contient les n − i plus grands éléments de A triés.",
      init: "Pour i = n, Construire-Tas(A) garantit que A[1..n] est un tas-max, et A[n+1..n] est vide.",
      maintenance:
        "A[1] est le plus grand des i plus petits éléments (donc ≤ à tout élément de A[i+1..n]). L'échange avec A[i] rend A[i..n] trié. Comme les fils de la racine restent des tas-max, Entasser-Max(A, 1, i−1) rétablit le tas sur A[1..i−1] pour i − 1.",
      termination:
        "À la sortie (i = 1), A[2..n] contient les n − 1 plus grands éléments triés et A[1] est le plus petit : tout A[1..n] est trié.",
    },
  },
  {
    id: "dicho",
    order: "07",
    title: "RECH-DICHO(A, x)",
    difficulty: "Cours · Invariant d'intervalle",
    subtitle: "Ici la zone sûre n'est pas A[1..i−1], c'est une fenêtre [L..R] qui rétrécit !",
    visualMode: "window",
    code: [
      "RECH-DICHO(A, x)",
      "  L ← 1 ; R ← n",
      "  while L ≤ R do",
      "    mid ← ⌊(L + R) / 2⌋",
      "    if A[mid] = x then return mid",
      "    if A[mid] < x then L ← mid + 1",
      "    else R ← mid − 1",
      "  return −1",
    ],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque tour du while, si x est présent dans A, alors x se trouve dans la fenêtre A[L..R].",
    sabotages: [
      {
        id: "none",
        label: "Code normal (chercher x = 21)",
        codeHint: "while L ≤ R  et  L ← mid + 1",
        summary: "On garde toujours 21 piégé à l'intérieur de la fenêtre [L..R].",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (L ← mid + 2)",
        codeHint: "Ligne 6 : L ← mid + 2 (saute mid + 1 !)",
        summary: "On saute la case 4 (21) : l'élément disparaît de la fenêtre [L..R] !",
      },
      {
        id: "termination",
        label: "Casser la Terminaison (while L < R)",
        codeHint: "Ligne 3 : while L < R do",
        summary: "Quand la fenêtre se réduit à 1 seule case [4..4], on sort sans même la tester !",
      },
    ],
    getSteps: (sabotage) => {
      const arr = [4, 9, 14, 21, 35, 42];
      if (sabotage === "maintenance") {
        return [
          {
            label: "Tour 1 : fenêtre [1..6]",
            phase: "init",
            activeLine: 1,
            array: arr,
            windowRange: [1, 6],
            midIdx: 3,
            vars: [
              { name: "x", value: "21" },
              { name: "L, R", value: "1, 6" },
              { name: "mid", value: "3 (A[3]=14)" },
            ],
            invariantFormula: "21 ∈ A[1..6]",
            invariantValue: "21 est à l'indice 4 ∈ [1..6] → VRAI",
            invariantHolds: true,
            explanation:
              "Au départ, la fenêtre couvre tout [1..6]. A[mid] = 14 < 21, donc on doit chercher à droite.",
          },
          {
            label: "Tour 2 : fenêtre [5..6] (bug !)",
            phase: "maintenance",
            activeLine: 5,
            array: arr,
            windowRange: [5, 6],
            midIdx: 5,
            vars: [
              { name: "x", value: "21" },
              { name: "L, R", value: "5, 6" },
              { name: "A[5..6]", value: "[35, 42]" },
            ],
            invariantFormula: "21 ∈ A[5..6] ?",
            invariantValue: "FAUX ! 21 (indice 4) est hors de [5..6]",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : avec L ← mid + 2 = 5, on a laissé tomber A[4] = 21 en dehors de la fenêtre ! L'algorithme va renvoyer −1 à tort.",
          },
        ];
      }

      if (sabotage === "termination") {
        return [
          {
            label: "Tour 1 : fenêtre [1..6]",
            phase: "init",
            activeLine: 3,
            array: arr,
            windowRange: [1, 6],
            midIdx: 3,
            vars: [
              { name: "x", value: "21" },
              { name: "L, R", value: "1, 6" },
              { name: "mid", value: "3 (14 < 21)" },
            ],
            invariantFormula: "21 ∈ A[1..6]",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "14 < 21, donc L passe à 4.",
          },
          {
            label: "Tour 2 : fenêtre [4..6]",
            phase: "maintenance",
            activeLine: 3,
            array: arr,
            windowRange: [4, 6],
            midIdx: 5,
            vars: [
              { name: "x", value: "21" },
              { name: "L, R", value: "4, 6" },
              { name: "mid", value: "5 (35 > 21)" },
            ],
            invariantFormula: "21 ∈ A[4..6]",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "35 > 21, donc R passe à 4.",
          },
          {
            label: "Sortie trop tôt (L = 4, R = 4)",
            phase: "termination",
            activeLine: 7,
            array: arr,
            windowRange: [4, 4],
            vars: [
              { name: "x", value: "21" },
              { name: "L, R", value: "4, 4" },
              { name: "retour", value: "−1 !" },
            ],
            invariantFormula: "Condition while L < R fausse, mais 21 ∈ A[4..4] !",
            invariantValue: "La fenêtre [4..4] n'est PAS vide → −1 est FAUX",
            invariantHolds: false,
            explanation:
              "Terminaison CASSÉE : quand L = R = 4, la fenêtre contient encore 1 case (A[4] = 21), donc la sortie ne prouve PAS l'absence !",
          },
        ];
      }

      return [
        {
          label: "Initialisation : fenêtre [1..6]",
          phase: "init",
          activeLine: 1,
          array: arr,
          windowRange: [1, 6],
          midIdx: 3,
          vars: [
            { name: "x", value: "21" },
            { name: "L, R", value: "1, 6" },
            { name: "mid", value: "3 (A[3]=14)" },
          ],
          invariantFormula: "21 ∈ A[1..6]",
          invariantValue: "Indice 4 ∈ [1..6] → VRAI",
          invariantHolds: true,
          explanation:
            "Initialisation : L = 1, R = 6, toute case est dans A[1..6]. Au milieu, A[3] = 14 < 21 : comme le tableau est trié, 21 ne peut pas être dans [1..3].",
        },
        {
          label: "Tour 2 : fenêtre [4..6]",
          phase: "maintenance",
          activeLine: 5,
          array: arr,
          windowRange: [4, 6],
          midIdx: 5,
          vars: [
            { name: "x", value: "21" },
            { name: "L, R", value: "4, 6" },
            { name: "mid", value: "5 (A[5]=35)" },
          ],
          invariantFormula: "21 ∈ A[4..6]",
          invariantValue: "Indice 4 ∈ [4..6] → VRAI",
          invariantHolds: true,
          explanation:
            "Maintenance : L ← mid + 1 = 4. 21 est toujours piégé dans [4..6] ! Puis A[5] = 35 > 21, donc on jette [5..6].",
        },
        {
          label: "Tour 3 : fenêtre [4..4] → Trouvé !",
          phase: "termination",
          activeLine: 4,
          array: arr,
          windowRange: [4, 4],
          midIdx: 4,
          foundIdx: 4,
          vars: [
            { name: "x", value: "21" },
            { name: "L, R", value: "4, 4" },
            { name: "mid", value: "4 (A[4]=21)" },
          ],
          invariantFormula: "21 ∈ A[4..4] et A[mid] == 21",
          invariantValue: "Retourne l'indice 4 → VRAI",
          invariantHolds: true,
          explanation:
            "Trouvé à l'indice 4 ! Et si x était absent, la boucle continuerait jusqu'à L > R (fenêtre vide), prouvant qu'il n'est nulle part.",
        },
      ];
    },
    challenge: {
      prompt:
        "On cherche x = 35 dans [4, 9, 14, 21, 35, 42]. Au tour 1, mid = 3 (A[3] = 14 < 35). Quelle nouvelle fenêtre garantit l'invariant « si x est dans A, alors x est dans A[L..R] » ?",
      array: [4, 9, 14, 21, 35, 42],
      targetIndex: 3,
      mode: "window",
      correctBoundary: 4,
      correctWindow: [4, 6],
      windowChoices: [
        {
          label: "A[4..6] = [21, 35, 42]  (L ← mid + 1)",
          range: [4, 6],
          reason:
            "Exact ! Comme A[3] = 14 < 35 et que A est trié, A[1..3] ne peut pas contenir 35 : la fenêtre sûre devient [4..6].",
        },
        {
          label: "A[1..2] = [4, 9]  (R ← mid − 1)",
          range: [1, 2],
          reason: "Faux côté ! 14 < 35, donc 35 est à droite de mid, pas à gauche.",
        },
        {
          label: "A[5..6] = [35, 42]  (L ← mid + 2)",
          range: [5, 6],
          reason:
            "Dangereux ! Si x avait été 21, tu l'aurais sauté et cassé l'invariant pour d'autres entrées !",
        },
      ],
      valueQuestion:
        "Et si la boucle while L ≤ R se termine sans rien trouver, que vaut la fenêtre ?",
      valueChoices: [
        {
          label: "Elle est vide (L > R), donc x ne peut pas être dans A",
          correct: true,
          feedback:
            "Exact ! « Si x est dans A, alors x est dans A[L..R] (vide) » est impossible, donc x est forcément absent !",
        },
        {
          label: "L = R et il reste une case non vérifiée",
          correct: false,
          feedback: "Non, grâce à while L ≤ R, le cas L = R est encore exécuté dans la boucle.",
        },
      ],
      successFeedback:
        "Tu as compris l'invariant d'intervalle ! Dans une recherche dichotomique, rien n'est « trié » par la boucle : c'est la zone où x peut encore se cacher qui rétrécit.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Quelle propriété relie x à la fenêtre [L..R] ?",
        options: [
          {
            id: "a",
            label: "Si x est dans A, alors x se trouve dans A[L..R].",
            correct: true,
            feedback: "Exact ! Formule en « Si…, alors… » car x peut aussi être absent du tableau.",
          },
          {
            id: "b",
            label: "x se trouve dans A[L..R].",
            correct: false,
            feedback:
              "Attention ! Si x n'est pas du tout dans A, cet énoncé est faux dès le départ. Il faut écrire « Si x est dans A, alors… ».",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation",
        prompt: "Pourquoi est-ce vrai avant le premier tour ?",
        options: [
          {
            id: "a",
            label: "L = 1 et R = n, donc A[L..R] = A[1..n] est le tableau tout entier.",
            correct: true,
            feedback: "Exact.",
          },
          {
            id: "b",
            label: "Parce que A[mid] = x.",
            correct: false,
            feedback: "Pas nécessairement ! On n'a pas encore calculé mid.",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Pourquoi réduit-on sans perdre x ?",
        options: [
          {
            id: "a",
            label:
              "Comme A est trié, si A[mid] < x alors A[L..mid] < x donc x (s'il existe) est dans A[mid+1..R]. Idem à gauche.",
            correct: true,
            feedback: "Impeccable : c'est la propriété d'ordre qui autorise à couper la moitié.",
          },
          {
            id: "b",
            label: "Parce qu'on divise la taille par 2.",
            correct: false,
            feedback:
              "Diviser par 2 donne la complexité O(log n), mais pas la preuve de correction !",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison",
        prompt: "Pourquoi return −1 est-il correct quand la boucle sort ?",
        options: [
          {
            id: "a",
            label:
              "À la sortie du while L ≤ R, on a L > R donc A[L..R] est vide : par l'invariant, x ne peut pas être dans A.",
            correct: true,
            feedback: "Brillant ! Fenêtre vide + invariant ⇒ x est forcément absent.",
          },
          {
            id: "b",
            label: "Parce que la boucle a fini.",
            correct: false,
            feedback: "Il faut préciser L > R (sous-tableau vide).",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération de la boucle while, si x appartient à A[1..n], alors x appartient au sous-tableau A[L..R].",
      init: "Avant le premier tour, L = 1 et R = n, donc A[L..R] = A[1..n] : l'invariant est trivialement vrai.",
      maintenance:
        "Si A[mid] = x, l'algorithme retourne mid (correct). Si A[mid] < x, comme A est trié, tous les éléments de A[L..mid] sont < x : x ne peut donc être que dans A[mid+1..R], et L ← mid + 1 préserve l'invariant. Symétriquement si A[mid] > x, R ← mid − 1 préserve l'invariant.",
      termination:
        "Si l'on sort de la boucle sans avoir retourné mid, alors L > R, ce qui signifie que A[L..R] est vide. D'après l'invariant, x ne peut pas appartenir à A, donc retourner −1 est correct.",
    },
  },
  {
    id: "plsc",
    order: "08",
    title: "LONGUEUR-PLSC — Test",
    difficulty: "Test · Exercice 1 Q3",
    subtitle:
      "Tableau 2D c[0..m, 0..n] : au début de la ligne i, toutes les lignes au-dessus (0..i−1) sont exactes.",
    visualMode: "dp-table",
    code: [
      "LONGUEUR-PLSC(X, Y)",
      "  for i ← 0 to m do c[i, 0] ← 0",
      "  for j ← 0 to n do c[0, j] ← 0",
      "  for i ← 1 to m do",
      "    for j ← 1 to n do",
      "      if X[i] = Y[j] then c[i,j] ← c[i−1,j−1] + 1",
      "      else c[i,j] ← max(c[i−1,j], c[i,j−1])",
    ],
    checkpointAfterLine: 3,
    invariantStatement:
      "Au début de chaque itération i de la boucle externe, pour tout 0 ≤ i′ < i et tout 0 ≤ j ≤ n, c[i′, j] contient la longueur d'une PLSC de X[1..i′] et Y[1..j].",
    sabotages: [
      {
        id: "none",
        label: "Code normal (X=ABC, Y=BAC)",
        codeHint: "c[0, j] ← 0  et  c[i−1, j−1] + 1",
        summary:
          "Chaque ligne calculée s'appuie sur la ligne juste au-dessus déjà garantie exacte.",
      },
      {
        id: "init",
        label: "Casser l'Initialisation (oublier c[0, j] ← 0)",
        codeHint: "On supprime la boucle : for j ← 0 to n do c[0, j] ← 0",
        summary: "Dès i = 1, la ligne 0 au-dessus du mur n'est pas initialisée à 0 !",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (oublier + 1)",
        codeHint: "Si X[i] = Y[j], c[i,j] ← c[i−1,j−1] sans + 1",
        summary:
          "Quand deux lettres correspondent (A=A), la ligne 1 reste à 0 au lieu de passer à 1.",
      },
    ],
    getSteps: (sabotage) => {
      if (sabotage === "init") {
        return [
          {
            label: "Initialisation cassée (i = 1)",
            phase: "init",
            activeLine: 2,
            array: [],
            dpReadyRows: -1,
            dpCurrentRow: 1,
            dpGrid: [
              [0, null, null, null],
              [0, null, null, null],
              [0, null, null, null],
              [0, null, null, null],
            ],
            vars: [
              { name: "i", value: "1" },
              { name: "ligne 0", value: "[0, ?, ?, ?]" },
            ],
            invariantFormula: "Pour i′ = 0, c[0, 0..3] == 0 ?",
            invariantValue: "c[0, 1..3] non initialisé → FAUX",
            invariantHolds: false,
            explanation:
              "Initialisation CASSÉE : au début de i = 1, la seule ligne au-dessus est i′ = 0, mais ses cases sont inconnues !",
          },
        ];
      }

      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (i = 1)",
            phase: "init",
            activeLine: 2,
            array: [],
            dpReadyRows: 0,
            dpCurrentRow: 1,
            dpGrid: [
              [0, 0, 0, 0],
              [0, null, null, null],
              [0, null, null, null],
              [0, null, null, null],
            ],
            vars: [{ name: "i", value: "1" }],
            invariantFormula: "Pour i′ = 0, c[0, 0..3] = 0",
            invariantValue: "Ligne 0 exacte → VRAI",
            invariantHolds: true,
            explanation: "Initialisation OK : la ligne 0 vaut 0 partout.",
          },
          {
            label: "Début du tour i = 2 (bug !)",
            phase: "maintenance",
            activeLine: 5,
            array: [],
            dpReadyRows: 1,
            dpCurrentRow: 2,
            dpGrid: [
              [0, 0, 0, 0],
              [0, 0, 0, 0],
              [0, null, null, null],
              [0, null, null, null],
            ],
            vars: [
              { name: "i", value: "2" },
              { name: "c[1, 2]", value: "0 (devrait être 1 !)" },
            ],
            invariantFormula: "PLSC('A', 'BA') doit valoir 1",
            invariantValue: "c[1, 2] = 0 ≠ 1 → FAUX !",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : X[1]=A et Y[2]=A étaient égaux, mais sans + 1 la case c[1, 2] est restée à 0.",
          },
        ];
      }

      return [
        {
          label: "Initialisation (i = 1)",
          phase: "init",
          activeLine: 2,
          array: [],
          dpReadyRows: 0,
          dpCurrentRow: 1,
          dpGrid: [
            [0, 0, 0, 0],
            [0, null, null, null],
            [0, null, null, null],
            [0, null, null, null],
          ],
          vars: [{ name: "i", value: "1" }],
          invariantFormula: "Pour i′ < 1 (i′ = 0), c[0, j] = 0",
          invariantValue: "PLSC(∅, Y[1..j]) = 0 → VRAI",
          invariantHolds: true,
          explanation:
            "Avant i = 1, seule la ligne 0 est au-dessus du mur : elle vaut 0 partout, ce qui est exact avec le mot vide.",
        },
        {
          label: "Début de la ligne i = 2",
          phase: "maintenance",
          activeLine: 5,
          array: [],
          dpReadyRows: 1,
          dpCurrentRow: 2,
          dpGrid: [
            [0, 0, 0, 0],
            [0, 0, 1, 1],
            [0, null, null, null],
            [0, null, null, null],
          ],
          vars: [
            { name: "i", value: "2" },
            { name: "ligne 1 (A)", value: "[0, 0, 1, 1]" },
          ],
          invariantFormula: "Lignes 0 et 1 exactes (PLSC('A', 'BAC') = 1)",
          invariantValue: "c[1, 3] = 1 → VRAI",
          invariantHolds: true,
          explanation:
            "La boucle interne vient de remplir la ligne 1 en lisant la ligne 0. Maintenant les lignes 0..1 sont vertes !",
        },
        {
          label: "Début de la ligne i = 3",
          phase: "maintenance",
          activeLine: 6,
          array: [],
          dpReadyRows: 2,
          dpCurrentRow: 3,
          dpGrid: [
            [0, 0, 0, 0],
            [0, 0, 1, 1],
            [0, 1, 1, 1],
            [0, null, null, null],
          ],
          vars: [
            { name: "i", value: "3" },
            { name: "ligne 2 (B)", value: "[0, 1, 1, 1]" },
          ],
          invariantFormula: "Lignes 0..2 exactes (PLSC('AB', 'BAC') = 1)",
          invariantValue: "c[2, 3] = 1 → VRAI",
          invariantHolds: true,
          explanation:
            "Au tour 2 (X[2]=B), la ligne 2 a utilisé la ligne 1 exacte + sa propre case à gauche. Tout 0..2 est verrouillé.",
        },
        {
          label: "Sortie (i = 4 = m + 1)",
          phase: "termination",
          activeLine: 5,
          array: [],
          dpReadyRows: 3,
          dpGrid: [
            [0, 0, 0, 0],
            [0, 0, 1, 1],
            [0, 1, 1, 1],
            [0, 1, 1, 2],
          ],
          vars: [
            { name: "i", value: "4 (m+1)" },
            { name: "c[3, 3]", value: "2 (PLSC = AC ou BC)" },
          ],
          invariantFormula: "Pour tout i′ < 4 (donc i′ = 3 = m), c[3, 3] exact",
          invariantValue: "c[3, 3] = 2 → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : à la sortie (i = m + 1 = 4), toutes les lignes 0..m sont vertes ! En prenant i′ = m et j = n, c[m, n] = 2 est la longueur exacte.",
        },
      ];
    },
    challenge: {
      prompt:
        "LONGUEUR-PLSC arrive juste au début du tour i = 3 (on va calculer la ligne 3). Quelles lignes du tableau c sont DÉJÀ garanties exactes par l'invariant ?",
      array: [],
      targetIndex: 3,
      mode: "dp-rows",
      correctBoundary: 2,
      dpRowChoices: [
        {
          label: "Les lignes 0, 1 et 2 (0 ≤ i′ < 3)",
          readyRows: 2,
          reason:
            "Exact ! Comme le mur est au-dessus de la ligne i = 3, les lignes 0, 1 et 2 sont déjà entièrement remplies et exactes.",
        },
        {
          label: "Seulement la ligne 0",
          readyRows: 0,
          reason: "Non, on a déjà fini les tours i = 1 et i = 2 !",
        },
        {
          label: "Toutes les lignes 0, 1, 2 et 3",
          readyRows: 3,
          reason: "Pas encore ! On est au DÉBUT de i = 3 : la ligne 3 n'a pas encore été calculée.",
        },
      ],
      valueQuestion: "Pour calculer c[3, 2], de quelles cases déjà exactes a-t-on besoin ?",
      valueChoices: [
        {
          label:
            "c[2, 1], c[2, 2] (ligne 2, exacte par invariant) et c[3, 1] (déjà calculée à gauche)",
          correct: true,
          feedback:
            "Exact ! Les cases du dessus viennent de l'invariant, et la case de gauche vient de l'étape j − 1.",
        },
        {
          label: "Seulement c[3, 3]",
          correct: false,
          feedback: "Non, le tableau se remplit du haut-gauche vers le bas-droite.",
        },
      ],
      successFeedback:
        "Parfait ! Sur un tableau 2D, l'astuce est de mettre le mur sur la boucle externe i : toutes les lignes i′ < i au-dessus sont déjà exactes.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant (boucle externe i)",
        prompt: "Que contiennent les lignes au-dessus de i au début du tour i ?",
        options: [
          {
            id: "a",
            label:
              "Pour tout 0 ≤ i′ < i et 0 ≤ j ≤ n, c[i′, j] = longueur d'une PLSC de X[1..i′] et Y[1..j].",
            correct: true,
            feedback: "Exact : formulation précise pour tout 0 ≤ i′ < i.",
          },
          {
            id: "b",
            label: "c[i, j] contient la longueur de la PLSC.",
            correct: false,
            feedback:
              "Attention ! Au début du tour i, la ligne i n'est pas encore calculée : c'est pour i′ < i.",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (i = 1)",
        prompt: "Quelle ligne vérifie 0 ≤ i′ < 1 ?",
        options: [
          {
            id: "a",
            label:
              "Uniquement i′ = 0, et la boucle préalable a fixé c[0, j] = 0 (PLSC avec préfixe vide).",
            correct: true,
            feedback: "Impeccable !",
          },
          {
            id: "b",
            label: "Aucune ligne n'existe avant i = 1.",
            correct: false,
            feedback: "Si ! La ligne 0 (mot vide) existe et a été remplie à 0 avant la boucle.",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Pourquoi la ligne i devient-elle exacte ?",
        options: [
          {
            id: "a",
            label:
              "La boucle interne utilise c[i−1, j−1], c[i−1, j] (exacts par invariant) et c[i, j−1] (calculé à gauche), donc par sous-structure optimale toute la ligne i est exacte pour i+1.",
            correct: true,
            feedback: "Parfait !",
          },
          {
            id: "b",
            label: "Parce que le tableau est de taille m × n.",
            correct: false,
            feedback: "m × n donne la complexité Θ(m·n), pas la correction !",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison (i = m + 1)",
        prompt: "Quelle case donne la réponse finale ?",
        options: [
          {
            id: "a",
            label:
              "À la sortie (i = m + 1), l'invariant appliqué à i′ = m et j = n donne c[m, n] = PLSC(X, Y).",
            correct: true,
            feedback: "Exactement la rédaction attendue au test !",
          },
          {
            id: "b",
            label: "À la sortie, c[0, 0] contient la réponse.",
            correct: false,
            feedback: "c[0, 0] vaut toujours 0 ; le résultat est tout en bas à droite en c[m, n].",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération i de la boucle externe (1 ≤ i ≤ m + 1), pour tout 0 ≤ i′ < i et tout 0 ≤ j ≤ n, la case c[i′, j] contient la longueur d'une PLSC de X[1..i′] et Y[1..j].",
      init: "Pour i = 1, seul i′ = 0 existe ; la boucle préalable a posé c[0, j] = 0, qui est la longueur exacte d'une PLSC avec X[1..0] vide.",
      maintenance:
        "Supposons la ligne i − 1 exacte. La boucle interne remplit c[i, 1..n] de gauche à droite à partir de c[i−1, j−1], c[i−1, j] (exacts par invariant) et c[i, j−1] (calculé au pas précédent, avec c[i, 0] = 0). Par la récurrence de sous-structure optimale, toute la ligne i est exacte, donc l'invariant est vrai pour i + 1.",
      termination:
        "À la sortie (i = m + 1), on applique l'invariant pour i′ = m et j = n : c[m, n] contient la longueur exacte d'une PLSC de X et Y.",
    },
  },
  {
    id: "huffman",
    order: "09",
    title: "HUFFMAN(C) — Test",
    difficulty: "Test · Exercice 2 Q3",
    subtitle:
      "Algorithme glouton : la file Q contient une forêt qui fait toujours partie d'un arbre optimal.",
    visualMode: "forest",
    code: [
      "HUFFMAN(C)",
      "  Q ← C  // n feuilles (fréquences)",
      "  for i ← 1 to n − 1 do",
      "    x ← EXTRAIRE-MIN(Q)",
      "    y ← EXTRAIRE-MIN(Q)",
      "    z ← fusion(x, y) ; z.freq ← x.freq + y.freq",
      "    INSÉRER(Q, z)",
      "  return EXTRAIRE-MIN(Q)",
    ],
    checkpointAfterLine: 2,
    invariantStatement:
      "Au début de chaque itération i, Q contient n − i + 1 arbres partitionnant C, et il existe un arbre optimal qui les contient tous.",
    sabotages: [
      {
        id: "none",
        label: "Code normal (f:5, e:9, c:12, a:45)",
        codeHint: "On fusionne les 2 PLUS PETITS à chaque tour (n − 1 fois)",
        summary: "Coût final = 45×1 + 12×2 + 5×3 + 9×3 = 111 (optimal).",
      },
      {
        id: "maintenance",
        label: "Casser la Maintenance (fusionner les 2 plus grands)",
        codeHint: "On fusionne c(12) et a(45) dès le tour 1 !",
        summary:
          "a(45) se retrouve à profondeur 2 au lieu de 1 : aucun arbre optimal ne contient z₁(c, a) !",
      },
      {
        id: "termination",
        label: "Casser la Terminaison (to n − 2)",
        codeHint: "for i ← 1 to n − 2 do",
        summary:
          "À la sortie, il reste 2 arbres séparés dans Q au lieu d'un seul arbre de codage !",
      },
    ],
    getSteps: (sabotage) => {
      if (sabotage === "maintenance") {
        return [
          {
            label: "Initialisation (i = 1)",
            phase: "init",
            activeLine: 1,
            array: [],
            forest: [
              { id: "f", label: "f", freq: 5, leaves: "f" },
              { id: "e", label: "e", freq: 9, leaves: "e" },
              { id: "c", label: "c", freq: 12, leaves: "c" },
              { id: "a", label: "a", freq: 45, leaves: "a" },
            ],
            vars: [
              { name: "i", value: "1" },
              { name: "|Q|", value: "4 (n−1+1)" },
            ],
            invariantFormula: "4 feuilles ∈ arbre optimal ?",
            invariantValue: "Tout arbre optimal a ces 4 feuilles → VRAI",
            invariantHolds: true,
            explanation: "Initialisation OK : Q contient les 4 feuilles de départ.",
          },
          {
            label: "Début de i = 2 (bug glouton !)",
            phase: "maintenance",
            activeLine: 5,
            array: [],
            forest: [
              { id: "f", label: "f", freq: 5, leaves: "f" },
              { id: "e", label: "e", freq: 9, leaves: "e" },
              { id: "z1", label: "z₁(c,a)", freq: 57, leaves: "c, a", isMerged: true },
            ],
            vars: [
              { name: "i", value: "2" },
              { name: "|Q|", value: "3" },
              { name: "coût final", value: "142 (vs 111)" },
            ],
            invariantFormula: "Existe-t-il un arbre optimal contenant z₁(c,a) ?",
            invariantValue: "NON ! Coût forcé = 142 > 111 → FAUX",
            invariantHolds: false,
            explanation:
              "Maintenance CASSÉE : en réunissant c(12) et a(45) ensemble, a(45) ne peut plus être à profondeur 1 ! Aucun arbre optimal ne contient cette forêt.",
          },
        ];
      }

      if (sabotage === "termination") {
        return [
          {
            label: "Initialisation (i = 1)",
            phase: "init",
            activeLine: 1,
            array: [],
            forest: [
              { id: "f", label: "f", freq: 5, leaves: "f" },
              { id: "e", label: "e", freq: 9, leaves: "e" },
              { id: "c", label: "c", freq: 12, leaves: "c" },
              { id: "a", label: "a", freq: 45, leaves: "a" },
            ],
            vars: [
              { name: "i", value: "1" },
              { name: "|Q|", value: "4" },
            ],
            invariantFormula: "|Q| == 4 − 1 + 1 = 4",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "Départ avec 4 feuilles.",
          },
          {
            label: "Début de i = 2",
            phase: "maintenance",
            activeLine: 6,
            array: [],
            forest: [
              { id: "c", label: "c", freq: 12, leaves: "c" },
              { id: "z1", label: "z₁(f,e)", freq: 14, leaves: "f, e", isMerged: true },
              { id: "a", label: "a", freq: 45, leaves: "a" },
            ],
            vars: [
              { name: "i", value: "2" },
              { name: "|Q|", value: "3" },
            ],
            invariantFormula: "|Q| == 4 − 2 + 1 = 3",
            invariantValue: "VRAI",
            invariantHolds: true,
            explanation: "f(5) et e(9) fusionnés en z₁(14).",
          },
          {
            label: "Sortie trop tôt (i = 3 = n − 1)",
            phase: "termination",
            activeLine: 7,
            array: [],
            forest: [
              { id: "z2", label: "z₂", freq: 26, leaves: "c, f, e", isMerged: true },
              { id: "a", label: "a", freq: 45, leaves: "a" },
            ],
            vars: [
              { name: "i", value: "3 (n−1)" },
              { name: "|Q|", value: "2 arbres !" },
            ],
            invariantFormula: "Attendu : |Q| = 1 seul arbre complet",
            invariantValue: "|Q| = 4 − 3 + 1 = 2 arbres → FAUX !",
            invariantHolds: false,
            explanation:
              "Terminaison CASSÉE : la boucle s'est arrêtée avec 2 arbres séparés dans Q ! EXTRAIRE-MIN(Q) va jeter a(45) ou z₂(26).",
          },
        ];
      }

      return [
        {
          label: "Initialisation (i = 1)",
          phase: "init",
          activeLine: 1,
          array: [],
          forest: [
            { id: "f", label: "f", freq: 5, leaves: "f" },
            { id: "e", label: "e", freq: 9, leaves: "e" },
            { id: "c", label: "c", freq: 12, leaves: "c" },
            { id: "a", label: "a", freq: 45, leaves: "a" },
          ],
          vars: [
            { name: "i", value: "1" },
            { name: "|Q|", value: "4 (n−1+1)" },
          ],
          invariantFormula: "|Q| = 4 − 1 + 1 = 4 arbres ; optimalité triviale",
          invariantValue: "Chaque feuille appartient à tout arbre optimal → VRAI",
          invariantHolds: true,
          explanation:
            "Avant le tour 1, Q contient les n = 4 feuilles individuelles. Évidemment, tout arbre de Huffman optimal contient ces 4 feuilles !",
        },
        {
          label: "Début du tour i = 2",
          phase: "maintenance",
          activeLine: 6,
          array: [],
          forest: [
            { id: "c", label: "c", freq: 12, leaves: "c" },
            { id: "z1", label: "z₁", freq: 14, leaves: "f, e", isMerged: true },
            { id: "a", label: "a", freq: 45, leaves: "a" },
          ],
          vars: [
            { name: "i", value: "2" },
            { name: "|Q|", value: "3 (n−2+1)" },
            { name: "fusion", value: "f(5) + e(9) → z₁(14)" },
          ],
          invariantFormula: "|Q| = 3 ; choix glouton (5, 9) optimal",
          invariantValue: "Il existe un arbre optimal contenant z₁(f,e) → VRAI",
          invariantHolds: true,
          explanation:
            "On a retiré 2 arbres (f et e) et inséré 1 arbre (z₁) : |Q| baisse de 1. Par la propriété du choix glouton, f et e peuvent être frères tout en bas d'un arbre optimal.",
        },
        {
          label: "Début du tour i = 3",
          phase: "maintenance",
          activeLine: 6,
          array: [],
          forest: [
            { id: "z2", label: "z₂", freq: 26, leaves: "c, f, e", isMerged: true },
            { id: "a", label: "a", freq: 45, leaves: "a" },
          ],
          vars: [
            { name: "i", value: "3" },
            { name: "|Q|", value: "2 (n−3+1)" },
            { name: "fusion", value: "c(12) + z₁(14) → z₂(26)" },
          ],
          invariantFormula: "|Q| = 2 ; choix glouton (12, 14) optimal",
          invariantValue: "Il existe un arbre optimal contenant z₂ → VRAI",
          invariantHolds: true,
          explanation:
            "Les deux plus petits étaient c(12) et z₁(14) : on les fusionne en z₂(26). La file n'a plus que 2 arbres.",
        },
        {
          label: "Sortie (i = 4 = n)",
          phase: "termination",
          activeLine: 7,
          array: [],
          forest: [{ id: "root", label: "Racine", freq: 71, leaves: "a, c, f, e", isMerged: true }],
          vars: [
            { name: "i", value: "4 (n)" },
            { name: "|Q|", value: "1 (n−n+1)" },
            { name: "coût", value: "111 (optimal)" },
          ],
          invariantFormula: "|Q| = n − n + 1 = 1 arbre contenant toutes les feuilles",
          invariantValue: "L'unique arbre restant est optimal → VRAI",
          invariantHolds: true,
          explanation:
            "Terminaison : la boucle for i ← 1 to n − 1 sort à i = n = 4. Il reste exactement n − n + 1 = 1 arbre dans Q, et par l'invariant il fait partie d'un arbre optimal : c'est donc l'arbre optimal !",
        },
      ];
    },
    challenge: {
      prompt:
        "HUFFMAN démarre avec n = 6 caractères. Au début de l'itération i = 4, combien d'arbres reste-t-il exactement dans la file Q ?",
      array: [],
      targetIndex: 4,
      mode: "dp-rows",
      correctBoundary: 3,
      dpRowChoices: [
        {
          label: "n − i + 1 = 6 − 4 + 1 = 3 arbres",
          readyRows: 3,
          reason:
            "Exact ! Chaque tour enlève 2 arbres et en remet 1 (−1 au total). Avant le tour 4, on a fait 3 fusions : 6 − 3 = 3 arbres.",
        },
        {
          label: "6 − 4 = 2 arbres",
          readyRows: 2,
          reason:
            "Attention ! À i = 4 on n'a pas encore fait la 4e fusion, seulement les 3 premières (soit 6 − 3 = 3 arbres).",
        },
        {
          label: "4 arbres",
          readyRows: 4,
          reason: "Non, on était à 4 arbres au début de i = 3.",
        },
      ],
      valueQuestion:
        "Et quand la boucle for i ← 1 to n − 1 s'arrête (i = n), combien en reste-t-il ?",
      valueChoices: [
        {
          label: "n − n + 1 = 1 seul arbre complet",
          correct: true,
          feedback:
            "Exact ! C'est pour ça que la boucle fait exactement n − 1 tours : elle réduit n feuilles à 1 arbre.",
        },
        {
          label: "0 arbre",
          correct: false,
          feedback: "Si |Q| valait 0, EXTRAIRE-MIN(Q) à la fin renverrait une erreur !",
        },
      ],
      successFeedback:
        "Nickel ! Retiens les 2 morceaux de l'invariant de Huffman : la taille |Q| = n − i + 1 ET le fait qu'un arbre optimal contient tous les sous-arbres de Q.",
    },
    proofSlots: [
      {
        id: "invariant",
        title: "1. Énoncer l'invariant",
        prompt: "Que vérifie la file Q au début de l'itération i ?",
        options: [
          {
            id: "a",
            label:
              "Q contient n − i + 1 sous-arbres partitionnant C, et il existe un arbre optimal pour C qui les contient tous.",
            correct: true,
            feedback: "Exact : taille exacte + optimalité préservée.",
          },
          {
            id: "b",
            label: "Q est toujours trié.",
            correct: false,
            feedback: "Être trié ne prouve pas que le codage final a coût minimal !",
          },
        ],
      },
      {
        id: "init",
        title: "2. Initialisation (i = 1)",
        prompt: "Pourquoi est-ce vrai au départ ?",
        options: [
          {
            id: "a",
            label:
              "Q contient les n = n − 1 + 1 feuilles individuelles : tout arbre optimal contient ces n feuilles.",
            correct: true,
            feedback: "Impeccable.",
          },
          {
            id: "b",
            label: "Q est vide.",
            correct: false,
            feedback: "Q est initialisée avec les n caractères de C.",
          },
        ],
      },
      {
        id: "maintenance",
        title: "3. Maintenance",
        prompt: "Pourquoi remplacer les deux minimums x, y par z garde-t-il l'optimalité ?",
        options: [
          {
            id: "a",
            label:
              "Par la propriété du choix glouton, il existe un arbre optimal où les deux plus faibles fréquences x et y sont frères sous un parent z.",
            correct: true,
            feedback:
              "Exact : on remplace 2 arbres par 1 (−1 en taille) tout en restant dans un arbre optimal.",
          },
          {
            id: "b",
            label: "Parce qu'on fait n log n opérations.",
            correct: false,
            feedback: "Ça c'est la complexité avec un tas, pas la preuve de correction.",
          },
        ],
      },
      {
        id: "termination",
        title: "4. Terminaison (i = n)",
        prompt: "Que reste-t-il dans Q à la sortie ?",
        options: [
          {
            id: "a",
            label:
              "Pour i = n, Q ne contient plus que n − n + 1 = 1 seul arbre, qui est donc optimal pour C.",
            correct: true,
            feedback: "Parfait !",
          },
          {
            id: "b",
            label: "Il reste 2 arbres qu'on compare.",
            correct: false,
            feedback: "Non, il n'en reste qu'un seul que EXTRAIRE-MIN retourne.",
          },
        ],
      },
    ],
    fullExamProof: {
      invariant:
        "Au début de chaque itération i (1 ≤ i ≤ n), la file Q contient n − i + 1 sous-arbres dont les feuilles partitionnent C, et il existe un arbre de codage optimal pour C qui contient tous ces sous-arbres.",
      init: "Pour i = 1, Q contient les n feuilles individuelles de C : tout arbre de codage optimal pour C contient évidemment ces n feuilles.",
      maintenance:
        "Supposons l'invariant vrai à i. Par la propriété du choix glouton, il existe un arbre optimal où les deux sous-arbres de fréquence minimale x et y sont frères. Fusionner x et y en z donne n − i sous-arbres qui figurent encore dans cet arbre optimal : l'invariant est vrai pour i + 1.",
      termination:
        "À la sortie (i = n), Q contient n − n + 1 = 1 seul arbre dont les feuilles forment tout C, et qui est contenu dans un arbre optimal : c'est donc un arbre de codage optimal.",
    },
  },
];

function phaseLabel(phase: Phase) {
  if (phase === "init") return "Initialisation";
  if (phase === "maintenance") return "Maintenance";
  return "Terminaison";
}

export function InvariantLab() {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx]!;

  const [sabotage, setSabotage] = useState<SabotageId>("none");
  const [stepIdx, setStepIdx] = useState(0);

  // Interactive Activity B state ("Tu es le CPU")
  const [pickedBoundary, setPickedBoundary] = useState<number | null>(null);
  const [pickedWindow, setPickedWindow] = useState<[number, number] | null>(null);
  const [pickedDpRows, setPickedDpRows] = useState<number | null>(null);
  const [pickedValueIdx, setPickedValueIdx] = useState<number | null>(null);

  // Interactive Activity C state (4-slot exam proof builder)
  const [proofChoices, setProofChoices] = useState<Record<string, string>>({});
  const [proofChecked, setProofChecked] = useState(false);
  const [showExamText, setShowExamText] = useState(false);

  const steps = useMemo(() => level.getSteps(sabotage), [level, sabotage]);
  const safeStepIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeStepIdx]!;

  const handleSelectLevel = (idx: number) => {
    setLevelIdx(idx);
    setSabotage("none");
    setStepIdx(0);
    setPickedBoundary(null);
    setPickedWindow(null);
    setPickedDpRows(null);
    setPickedValueIdx(null);
    setProofChoices({});
    setProofChecked(false);
    setShowExamText(false);
  };

  const handleSelectSabotage = (id: SabotageId) => {
    setSabotage(id);
    setStepIdx(0);
  };

  const handleResetChallenge = () => {
    setPickedBoundary(null);
    setPickedWindow(null);
    setPickedDpRows(null);
    setPickedValueIdx(null);
  };

  const boundaryCorrect =
    level.challenge.mode === "prefix" || level.challenge.mode === "suffix-heap"
      ? pickedBoundary === level.challenge.correctBoundary
      : level.challenge.mode === "window"
        ? pickedWindow !== null &&
          level.challenge.correctWindow !== undefined &&
          pickedWindow[0] === level.challenge.correctWindow[0] &&
          pickedWindow[1] === level.challenge.correctWindow[1]
        : pickedDpRows === level.challenge.correctBoundary;

  const pickedValueChoice =
    pickedValueIdx !== null ? level.challenge.valueChoices[pickedValueIdx] : null;

  const allProofSelected = level.proofSlots.every((slot) => Boolean(proofChoices[slot.id]));
  const correctProofCount = level.proofSlots.filter((slot) => {
    const chosen = proofChoices[slot.id];
    return slot.options.find((o) => o.id === chosen)?.correct;
  }).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-10">
        {/* Simple Algorithm Selector Links */}
        <section aria-label="Choix de l'algorithme">
          <div className="mb-2.5 font-serif text-sm text-muted-foreground">
            Choisir un algorithme :
          </div>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-border pb-4 font-serif">
            {LEVELS.map((lvl, idx) => {
              const active = idx === levelIdx;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelectLevel(idx)}
                  aria-pressed={active}
                  className={`cursor-pointer whitespace-nowrap text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "font-semibold text-primary underline underline-offset-4"
                      : "text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                  }`}
                >
                  <span className="mr-1.5 font-mono text-xs">{lvl.order}</span>
                  <span>{lvl.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 1: Two-Zone Interactive Sandbox (Stage + Concept/Sabotage Deck) */}
        <section aria-labelledby="sandbox-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium tracking-wide text-primary">
                Étape 1 · Observer le mur de l'invariant en direct
              </div>
              <h2
                id="sandbox-heading"
                className="mt-1 font-serif text-2xl font-semibold text-foreground sm:text-3xl"
              >
                {level.title} — Où regarder dans le code ?
              </h2>
              <p className="mt-1 font-serif text-sm text-muted-foreground">{level.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                disabled={safeStepIdx === 0}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-border bg-background px-3.5 font-serif text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Précédent</span>
              </button>
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.min(steps.length - 1, s + 1))}
                disabled={safeStepIdx >= steps.length - 1}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-primary bg-primary px-4 font-serif text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <span>Tour suivant</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                aria-label="Revenir au début"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-border bg-background px-3 font-serif text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Début</span>
              </button>
              <span className="ml-1 font-mono text-sm tabular-nums text-muted-foreground">
                {safeStepIdx + 1}/{steps.length}
              </span>
            </div>
          </div>

          {/* 60% Stage / 40% Concept & Sabotage Deck */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
            {/* LEFT: Interactive Stage */}
            <div className="rounded-[var(--radius)] border border-border bg-card/60 p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2 font-serif text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{current.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>Phase : {phaseLabel(current.phase)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {steps.map((s, idx) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      aria-label={`Aller à l'étape ${idx + 1} : ${s.label}`}
                      className={`h-2.5 cursor-pointer rounded-full transition-all ${
                        idx === safeStepIdx
                          ? "w-7 bg-primary"
                          : "w-2.5 bg-border hover:bg-muted-foreground/50"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Stage renderer by visualMode */}
              {level.visualMode === "dp-table" && current.dpGrid ? (
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-serif">
                    <span>
                      Lignes vertes = déjà calculées et exactes (
                      <span className="font-mono">
                        {current.dpReadyRows !== undefined && current.dpReadyRows >= 0
                          ? `0..${current.dpReadyRows}`
                          : "aucune"}
                      </span>
                      )
                    </span>
                    {current.dpCurrentRow !== undefined && (
                      <span>
                        Ligne à remplir :{" "}
                        <span className="font-mono font-semibold text-primary">
                          i = {current.dpCurrentRow}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse font-mono text-sm tabular-nums">
                      <thead>
                        <tr>
                          <th className="border border-border bg-background px-3 py-2 text-left text-xs text-muted-foreground">
                            i \ j
                          </th>
                          <th className="border border-border bg-background px-3 py-2 text-center text-xs text-muted-foreground">
                            0 (∅)
                          </th>
                          {PLSC_Y.map((ch, jIdx) => (
                            <th
                              key={jIdx}
                              className="border border-border bg-background px-3 py-2 text-center text-xs text-foreground"
                            >
                              {jIdx + 1} ({ch})
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {current.dpGrid.map((row, rIdx) => {
                          const isReady =
                            current.dpReadyRows !== undefined && rIdx <= current.dpReadyRows;
                          const isNext = current.dpCurrentRow === rIdx;
                          return (
                            <tr
                              key={rIdx}
                              className={
                                isReady
                                  ? "bg-emerald-500/10"
                                  : isNext
                                    ? "bg-primary/8"
                                    : "bg-background/60"
                              }
                            >
                              <th className="border border-border px-3 py-2 text-left text-xs">
                                <span className="text-foreground">
                                  {rIdx === 0 ? "0 (∅)" : `${rIdx} (${PLSC_X[rIdx - 1]})`}
                                </span>
                                {isReady && (
                                  <span className="ml-2 font-serif text-[11px] font-normal text-emerald-800">
                                    ✓ exacte
                                  </span>
                                )}
                                {isNext && (
                                  <span className="ml-2 font-serif text-[11px] font-normal text-primary">
                                    → tour i={rIdx}
                                  </span>
                                )}
                              </th>
                              {row.map((cell, cIdx) => {
                                const isFinalCell =
                                  current.phase === "termination" && rIdx === 3 && cIdx === 3;
                                return (
                                  <td
                                    key={cIdx}
                                    className={`border border-border px-3 py-2 text-center font-semibold ${
                                      isFinalCell
                                        ? "bg-emerald-500/25 text-foreground ring-1 ring-emerald-700"
                                        : cell === null
                                          ? "text-muted-foreground/50"
                                          : "text-foreground"
                                    }`}
                                  >
                                    {cell === null ? "?" : cell}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : level.visualMode === "forest" && current.forest ? (
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-serif">
                    <span>
                      File de priorité <span className="font-mono font-semibold">Q</span> (contient{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {current.forest.length}
                      </span>{" "}
                      {current.forest.length > 1 ? "arbres" : "arbre"})
                    </span>
                    <span>
                      Convention : on fusionne les 2 plus petites fréquences à chaque tour
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 py-2">
                    {current.forest.map((tree) => (
                      <motion.div
                        key={tree.id}
                        layout
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className={`min-w-[110px] rounded-[var(--radius)] border p-3 ${
                          tree.isMerged
                            ? "border-primary/60 bg-primary/10"
                            : "border-emerald-700/35 bg-emerald-500/10"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-base font-semibold text-foreground">
                            {tree.label}
                          </span>
                          <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                            {tree.freq}
                          </span>
                        </div>
                        <div className="mt-1 font-serif text-xs text-muted-foreground">
                          feuilles : <span className="font-mono">{tree.leaves}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-serif">
                    {level.visualMode === "prefix" ? (
                      <>
                        <span>
                          Zone verte = déjà finie (
                          <span className="font-mono">
                            {current.doneCount === 0 ? "vide" : `A[1..${current.doneCount}]`}
                          </span>
                          )
                        </span>
                        {current.cursorIdx !== undefined && (
                          <span>
                            Case en attente :{" "}
                            <span className="font-mono font-semibold text-primary">
                              A[{current.cursorIdx}]
                            </span>
                          </span>
                        )}
                      </>
                    ) : level.visualMode === "suffix-heap" ? (
                      <>
                        <span>
                          Tas-max à gauche :{" "}
                          <span className="font-mono font-semibold text-foreground">
                            A[1..{current.heapEnd}]
                          </span>
                        </span>
                        <span>
                          Zone verte triée à droite :{" "}
                          <span className="font-mono font-semibold text-emerald-800">
                            {current.heapEnd === current.array.length
                              ? "vide"
                              : `A[${(current.heapEnd ?? 0) + 1}..${current.array.length}]`}
                          </span>
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          Fenêtre active :{" "}
                          <span className="font-mono font-semibold text-foreground">
                            A[{current.windowRange?.[0]}..{current.windowRange?.[1]}]
                          </span>
                        </span>
                        <span>Cible recherchée : x = 21 (indice 4)</span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 py-2">
                    {current.array.map((val, idx) => {
                      const oneIdx = idx + 1;

                      let boxClass = "border-border bg-background text-muted-foreground";
                      let roleLabel = "Pas touchée";
                      let showWallBefore = false;

                      if (level.visualMode === "prefix") {
                        const isDone =
                          current.doneCount !== undefined && oneIdx <= current.doneCount;
                        const isCursor = current.cursorIdx === oneIdx;
                        showWallBefore =
                          current.doneCount !== undefined && oneIdx === current.doneCount + 1;
                        if (isDone) {
                          boxClass = "border-emerald-600/50 bg-emerald-500/12 text-foreground";
                          roleLabel = "Finie";
                        } else if (isCursor) {
                          boxClass =
                            "border-primary bg-primary/12 text-foreground ring-1 ring-primary/40";
                          roleLabel = current.phase === "termination" ? "Dernier" : "Prochaine";
                        }
                      } else if (level.visualMode === "suffix-heap") {
                        const isHeap = current.heapEnd !== undefined && oneIdx <= current.heapEnd;
                        showWallBefore =
                          current.heapEnd !== undefined && oneIdx === current.heapEnd + 1;
                        if (isHeap) {
                          boxClass =
                            oneIdx === 1
                              ? "border-primary bg-primary/12 text-foreground ring-1 ring-primary/40"
                              : "border-foreground/35 bg-background text-foreground";
                          roleLabel = oneIdx === 1 ? "Max tas" : "Dans tas";
                        } else {
                          boxClass = "border-emerald-600/50 bg-emerald-500/12 text-foreground";
                          roleLabel = "Triée";
                        }
                      } else {
                        const inWindow =
                          current.windowRange !== undefined &&
                          oneIdx >= current.windowRange[0] &&
                          oneIdx <= current.windowRange[1];
                        const isMid = current.midIdx === oneIdx;
                        const isFound = current.foundIdx === oneIdx;
                        if (isFound) {
                          boxClass =
                            "border-emerald-600 bg-emerald-500/15 text-foreground ring-1 ring-emerald-600/40";
                          roleLabel = "Trouvé !";
                        } else if (isMid) {
                          boxClass =
                            "border-primary bg-primary/12 text-foreground ring-1 ring-primary/40";
                          roleLabel = "mid";
                        } else if (inWindow) {
                          boxClass = "border-foreground/40 bg-background text-foreground";
                          roleLabel = "Fenêtre";
                        } else {
                          boxClass = "border-border/70 bg-muted/40 text-muted-foreground/60";
                          roleLabel = "Éliminée";
                        }
                      }

                      return (
                        <div key={oneIdx} className="flex items-center gap-2">
                          {showWallBefore && (
                            <motion.div
                              layout
                              transition={{ type: "spring", stiffness: 320, damping: 28 }}
                              className="flex flex-col items-center px-1"
                              aria-label="Mur de l'invariant"
                            >
                              <div className="h-14 w-0.5 bg-primary" />
                              <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                                Mur
                              </span>
                            </motion.div>
                          )}

                          <motion.div
                            layout
                            transition={{ type: "spring", stiffness: 320, damping: 28 }}
                            className="flex flex-col items-center"
                          >
                            <span className="mb-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                              A[{oneIdx}]
                            </span>
                            <div
                              className={`flex h-14 w-14 items-center justify-center rounded-[var(--radius)] border font-mono text-xl font-semibold tabular-nums transition-colors ${boxClass}`}
                            >
                              {val}
                            </div>
                            <span className="mt-1 font-serif text-[11px] text-muted-foreground">
                              {roleLabel}
                            </span>
                          </motion.div>
                        </div>
                      );
                    })}

                    {((level.visualMode === "prefix" &&
                      current.doneCount === current.array.length) ||
                      (level.visualMode === "suffix-heap" &&
                        current.heapEnd === current.array.length)) && (
                      <motion.div
                        layout
                        className="flex flex-col items-center px-1"
                        aria-label="Mur à la fin du tableau"
                      >
                        <div className="h-14 w-0.5 bg-primary" />
                        <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                          {level.visualMode === "suffix-heap" ? "Mur" : "Fin"}
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Variables readout */}
              <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                {current.vars.map((v) => (
                  <div
                    key={v.name}
                    className="rounded-[var(--radius)] border border-border bg-background px-3 py-1.5 font-mono text-sm tabular-nums"
                  >
                    <span className="text-muted-foreground">{v.name} = </span>
                    <span className="font-semibold text-foreground">{v.value}</span>
                  </div>
                ))}
              </div>

              {/* Live Invariant Checker */}
              <div
                className={`mt-5 rounded-[var(--radius)] border p-4 ${
                  current.invariantHolds
                    ? "border-emerald-700/30 bg-emerald-500/8"
                    : "border-destructive/40 bg-destructive/8"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-serif text-sm font-semibold">
                    {current.invariantHolds ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-800">VÉRIFICATION DE L'INVARIANT : VRAI</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-destructive" />
                        <span className="text-destructive">
                          VÉRIFICATION DE L'INVARIANT : FAUX (CASSÉ !)
                        </span>
                      </>
                    )}
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {current.invariantFormula}
                  </span>
                </div>

                <div className="mt-2 font-mono text-sm font-semibold text-foreground tabular-nums">
                  {current.invariantValue}
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${level.id}-${sabotage}-${safeStepIdx}`}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.16 }}
                    className="mt-2 font-serif text-base leading-relaxed text-foreground"
                  >
                    {current.explanation}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT: Pseudocode with Checkpoint + Sabotage Panel */}
            <div className="space-y-6">
              <div className="rounded-[var(--radius)] border border-border bg-card/50 p-5">
                <div className="mb-2 font-serif text-xs font-semibold uppercase tracking-widest text-primary">
                  Phrase de l'invariant
                </div>
                <p className="font-serif text-base leading-relaxed text-foreground">
                  {level.invariantStatement}
                </p>

                <div className="mt-4 border-t border-border pt-4">
                  <div className="mb-2 font-serif text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Code et ligne en cours
                  </div>
                  <div className="space-y-1 overflow-x-auto font-mono text-xs sm:text-sm">
                    {level.code.map((line, i) => {
                      const isActive = current.activeLine === i;
                      const showCheckpointBar = i === level.checkpointAfterLine;
                      return (
                        <div key={i}>
                          <div
                            className={`rounded-[var(--radius)] px-2.5 py-1 transition-colors ${
                              isActive
                                ? "bg-primary/14 font-semibold text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            <span className="mr-3 select-none text-xs opacity-60 tabular-nums">
                              {i + 1}
                            </span>
                            <span className="whitespace-pre">{line}</span>
                          </div>
                          {showCheckpointBar && (
                            <div className="my-1 flex items-center gap-2 px-2 text-[11px] font-sans font-semibold text-primary">
                              <span className="h-px flex-1 bg-primary/40" />
                              <span>CHECKPOINT · On vérifie l'invariant ici</span>
                              <span className="h-px flex-1 bg-primary/40" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sabotage Switcher */}
              <div className="rounded-[var(--radius)] border border-border bg-background p-5">
                <div className="flex items-center gap-2 font-serif text-sm font-semibold text-foreground">
                  <ShieldAlert className="h-4 w-4 text-primary" />
                  <span>Expérience : Casse le code pour voir pourquoi les 3 étapes comptent</span>
                </div>
                <p className="mt-1 font-serif text-sm text-muted-foreground">
                  Clique sur un bug ci-dessous puis avance dans les tours : regarde exactement
                  quelle étape passe au rouge.
                </p>

                <div className="mt-3 space-y-2">
                  {level.sabotages.map((sab) => {
                    const active = sabotage === sab.id;
                    return (
                      <button
                        key={sab.id}
                        type="button"
                        onClick={() => handleSelectSabotage(sab.id)}
                        className={`w-full cursor-pointer rounded-[var(--radius)] border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border bg-card/40 text-foreground hover:bg-card"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-sm font-semibold">{sab.label}</span>
                          {sab.id !== "none" && active && (
                            <AlertTriangle className="h-4 w-4 shrink-0 text-primary" />
                          )}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {sab.codeHint}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 font-serif text-sm text-muted-foreground">
                  {level.sabotages.find((s) => s.id === sabotage)?.summary}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive "Tu es le CPU" Hands-on Boundary Challenge */}
        <section aria-labelledby="cpu-heading" className="border-t border-border pt-10">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-medium tracking-wide text-primary">
                Étape 2 · À toi de jouer
              </div>
              <h2
                id="cpu-heading"
                className="mt-1 font-serif text-2xl font-semibold text-foreground"
              >
                Place la frontière toi-même
              </h2>
            </div>
            <button
              type="button"
              onClick={handleResetChallenge}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-border bg-background px-3 py-1.5 font-serif text-sm text-muted-foreground hover:bg-accent hover:text-foreground whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Effacer mes choix</span>
            </button>
          </div>

          <div className="rounded-[var(--radius)] border border-border bg-card/50 p-5 sm:p-7">
            <p className="font-serif text-base leading-relaxed text-foreground">
              {level.challenge.prompt}
            </p>

            {level.challenge.mode === "prefix" || level.challenge.mode === "suffix-heap" ? (
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  {level.challenge.array.map((val, idx) => {
                    const oneIdx = idx + 1;
                    const isPrefixChallenge = level.challenge.mode === "prefix";
                    const isHighlighted =
                      pickedBoundary !== null &&
                      (isPrefixChallenge ? oneIdx <= pickedBoundary : oneIdx >= pickedBoundary);
                    const showWallBefore = !isPrefixChallenge && pickedBoundary === oneIdx;
                    const showWallAfter = isPrefixChallenge && pickedBoundary === oneIdx;

                    return (
                      <div key={oneIdx} className="flex items-center gap-2.5">
                        {showWallBefore && (
                          <div className="flex flex-col items-center px-1">
                            <div
                              className={`h-14 w-0.5 ${
                                boundaryCorrect ? "bg-emerald-600" : "bg-primary"
                              }`}
                            />
                            <span
                              className={`mt-1 font-mono text-[10px] font-semibold uppercase ${
                                boundaryCorrect ? "text-emerald-700" : "text-primary"
                              }`}
                            >
                              Mur
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setPickedBoundary(oneIdx)}
                          className="group flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          <span className="mb-1 font-mono text-xs text-muted-foreground tabular-nums">
                            A[{oneIdx}]
                          </span>
                          <span
                            className={`flex h-14 w-14 items-center justify-center rounded-[var(--radius)] border font-mono text-lg font-semibold tabular-nums transition-colors ${
                              isHighlighted
                                ? boundaryCorrect
                                  ? "border-emerald-600 bg-emerald-500/15 text-foreground"
                                  : "border-primary bg-primary/14 text-foreground"
                                : "border-border bg-background text-foreground group-hover:border-primary/60"
                            }`}
                          >
                            {val}
                          </span>
                        </button>
                        {showWallAfter && (
                          <div className="flex flex-col items-center px-1">
                            <div
                              className={`h-14 w-0.5 ${
                                boundaryCorrect ? "bg-emerald-600" : "bg-primary"
                              }`}
                            />
                            <span
                              className={`mt-1 font-mono text-[10px] font-semibold uppercase ${
                                boundaryCorrect ? "text-emerald-700" : "text-primary"
                              }`}
                            >
                              Mur
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {pickedBoundary !== null && (
                  <div
                    className={`mt-4 flex items-start gap-2.5 rounded-[var(--radius)] border px-4 py-3 font-serif text-sm ${
                      boundaryCorrect
                        ? "border-emerald-700/30 bg-emerald-500/8 text-foreground"
                        : "border-destructive/40 bg-destructive/8 text-foreground"
                    }`}
                  >
                    {boundaryCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    )}
                    <div>
                      {level.challenge.mode === "prefix" ? (
                        boundaryCorrect ? (
                          <span>
                            <strong>Exact !</strong> Au début du tour{" "}
                            <span className="font-mono">{level.challenge.targetIndex}</span>, seules
                            les cases{" "}
                            <span className="font-mono">
                              A[1..{level.challenge.correctBoundary}]
                            </span>{" "}
                            sont terminées.
                          </span>
                        ) : pickedBoundary >= level.challenge.targetIndex ? (
                          <span>
                            Trop loin ! Tu as inclus{" "}
                            <span className="font-mono">A[{level.challenge.targetIndex}]</span>,
                            mais au <strong>début</strong> du tour {level.challenge.targetIndex}, le
                            corps de boucle pour cette case n'a pas encore tourné !
                          </span>
                        ) : (
                          <span>
                            Trop court ! Le tour précédent (
                            <span className="font-mono">{level.challenge.correctBoundary}</span>)
                            est déjà fini lui aussi.
                          </span>
                        )
                      ) : boundaryCorrect ? (
                        <span>
                          <strong>Exact !</strong> À i = {level.challenge.targetIndex}, le tas
                          occupe <span className="font-mono">A[1..3]</span> et la zone triée
                          commence à <span className="font-mono">A[4..5]</span>.
                        </span>
                      ) : (
                        <span>
                          Pas tout à fait ! À i = 3, le sous-tableau trié est{" "}
                          <span className="font-mono">A[i+1..n] = A[4..5]</span> : sa première case
                          est donc <span className="font-mono">A[4]</span>.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : level.challenge.mode === "window" ? (
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {level.challenge.array.map((val, idx) => {
                    const oneIdx = idx + 1;
                    const highlighted =
                      pickedWindow !== null &&
                      oneIdx >= pickedWindow[0] &&
                      oneIdx <= pickedWindow[1];
                    return (
                      <div key={oneIdx} className="flex flex-col items-center">
                        <span className="mb-1 font-mono text-xs text-muted-foreground tabular-nums">
                          A[{oneIdx}]
                        </span>
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-[var(--radius)] border font-mono text-base font-semibold tabular-nums ${
                            highlighted
                              ? boundaryCorrect
                                ? "border-emerald-600 bg-emerald-500/15 text-foreground"
                                : "border-destructive bg-destructive/10 text-foreground"
                              : "border-border bg-background text-muted-foreground"
                          }`}
                        >
                          {val}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  {level.challenge.windowChoices?.map((opt) => {
                    const selected =
                      pickedWindow?.[0] === opt.range[0] && pickedWindow?.[1] === opt.range[1];
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setPickedWindow(opt.range)}
                        className={`cursor-pointer rounded-[var(--radius)] border px-3.5 py-2.5 text-left font-mono text-xs transition-colors ${
                          selected
                            ? "border-primary bg-primary/12 font-semibold text-foreground"
                            : "border-border bg-background text-foreground hover:bg-accent"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {pickedWindow !== null && (
                  <p className="font-serif text-sm text-foreground">
                    {
                      level.challenge.windowChoices?.find(
                        (c) => c.range[0] === pickedWindow[0] && c.range[1] === pickedWindow[1],
                      )?.reason
                    }
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  {level.challenge.dpRowChoices?.map((opt) => {
                    const selected = pickedDpRows === opt.readyRows;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setPickedDpRows(opt.readyRows)}
                        className={`cursor-pointer rounded-[var(--radius)] border px-3.5 py-2.5 text-left font-serif text-sm transition-colors ${
                          selected
                            ? opt.readyRows === level.challenge.correctBoundary
                              ? "border-emerald-600 bg-emerald-500/12 font-semibold text-foreground"
                              : "border-destructive bg-destructive/10 font-semibold text-foreground"
                            : "border-border bg-background text-foreground hover:bg-accent"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {pickedDpRows !== null && (
                  <p className="font-serif text-sm text-foreground">
                    {
                      level.challenge.dpRowChoices?.find((c) => c.readyRows === pickedDpRows)
                        ?.reason
                    }
                  </p>
                )}
              </div>
            )}

            {/* Second mini-question */}
            <div className="mt-6 border-t border-border pt-5">
              <p className="font-serif text-base font-medium text-foreground">
                {level.challenge.valueQuestion}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {level.challenge.valueChoices.map((choice, idx) => {
                  const selected = pickedValueIdx === idx;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() => setPickedValueIdx(idx)}
                      className={`cursor-pointer rounded-[var(--radius)] border px-4 py-2 font-serif text-sm transition-colors ${
                        selected
                          ? choice.correct
                            ? "border-emerald-600 bg-emerald-500/12 font-semibold text-foreground"
                            : "border-destructive bg-destructive/10 font-semibold text-foreground"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>

              {pickedValueChoice && (
                <p
                  className={`mt-3 font-serif text-sm ${
                    pickedValueChoice.correct ? "text-emerald-800" : "text-destructive"
                  }`}
                >
                  {pickedValueChoice.feedback}
                </p>
              )}

              {boundaryCorrect && pickedValueChoice?.correct && (
                <div className="mt-4 flex items-start gap-2 rounded-[var(--radius)] border border-emerald-700/30 bg-background px-4 py-3 font-serif text-sm text-foreground">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{level.challenge.successFeedback}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 3: Build the 3-step French exam proof */}
        <section aria-labelledby="proof-heading" className="border-t border-border pt-10">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="text-xs font-medium tracking-wide text-primary">
                Étape 3 · Rédiger pour l'examen
              </div>
              <h2
                id="proof-heading"
                className="mt-1 font-serif text-2xl font-semibold text-foreground"
              >
                Assemble la preuve complète en 3 étapes
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowExamText((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius)] border border-border bg-background px-3.5 py-2 font-serif text-sm text-foreground transition-colors hover:bg-accent whitespace-nowrap shrink-0"
              >
                <Eye className="h-4 w-4 text-primary" />
                <span>
                  {showExamText ? "Masquer le corrigé rédigé" : "Voir la rédaction type examen"}
                </span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {level.proofSlots.map((slot) => {
              const selectedId = proofChoices[slot.id];
              const selectedOption = slot.options.find((o) => o.id === selectedId);
              return (
                <div
                  key={slot.id}
                  className="rounded-[var(--radius)] border border-border bg-card/40 p-5"
                >
                  <div className="font-serif text-base font-semibold text-foreground">
                    {slot.title}
                  </div>
                  <p className="mt-1 font-serif text-sm text-muted-foreground">{slot.prompt}</p>

                  <div className="mt-3 space-y-2">
                    {slot.options.map((opt) => {
                      const isChosen = selectedId === opt.id;
                      let stateClass =
                        "border-border bg-background text-foreground hover:bg-accent/60";
                      if (isChosen) {
                        if (proofChecked) {
                          stateClass = opt.correct
                            ? "border-emerald-600 bg-emerald-500/10 text-foreground"
                            : "border-destructive bg-destructive/10 text-foreground";
                        } else {
                          stateClass = "border-primary bg-primary/10 text-foreground";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setProofChoices((prev) => ({ ...prev, [slot.id]: opt.id }));
                            setProofChecked(false);
                          }}
                          className={`w-full cursor-pointer rounded-[var(--radius)] border px-3.5 py-2.5 text-left font-serif text-sm leading-snug transition-colors ${stateClass}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {proofChecked && selectedOption && (
                    <div
                      className={`mt-3 flex items-start gap-2 font-serif text-sm ${
                        selectedOption.correct ? "text-emerald-800" : "text-destructive"
                      }`}
                    >
                      {selectedOption.correct ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      ) : (
                        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      )}
                      <span>{selectedOption.feedback}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={!allProofSelected}
              onClick={() => setProofChecked(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-primary bg-primary px-5 py-2.5 font-serif text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Vérifier ma preuve</span>
            </button>

            {proofChecked && (
              <span className="font-serif text-base font-semibold text-foreground tabular-nums">
                Résultat : {correctProofCount}/{level.proofSlots.length} étapes correctes
                {correctProofCount === level.proofSlots.length
                  ? " — Prêt pour l'examen !"
                  : " — Regarde les explications en rouge."}
              </span>
            )}
          </div>

          {showExamText && (
            <div className="mt-6 rounded-[var(--radius)] border border-border bg-card p-6 font-serif text-base leading-relaxed text-foreground">
              <div className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
                Copie modèle à retenir pour {level.title}
              </div>
              <ul className="space-y-2.5">
                <li>
                  <strong>Invariant :</strong> {level.fullExamProof.invariant}
                </li>
                <li>
                  <strong>Initialisation :</strong> {level.fullExamProof.init}
                </li>
                <li>
                  <strong>Maintenance :</strong> {level.fullExamProof.maintenance}
                </li>
                <li>
                  <strong>Terminaison :</strong> {level.fullExamProof.termination}
                </li>
              </ul>
            </div>
          )}
        </section>
      </div>
    </MotionConfig>
  );
}
