/**
 * Éclats du hero : △ ○ × □ projetés depuis le visage comme du verre brisé.
 * Calculés au build, avec un hasard à graine fixe : le dessin est toujours le
 * même. Repère du portrait (800 × 803) ; les éclats en débordent.
 */
export type ShatterLayer = {
  side: "left" | "right";
  /** 0 = lointain et pâle, 2 = proche et lumineux. */
  depth: 0 | 1 | 2;
  /** Contours, tous les éclats de la couche réunis. */
  edges: string;
  /** Formes fermées seulement : le reflet du verre. */
  glass: string;
};

type Point = [number, number];

const CENTER: Point = [380, 370];
const COUNT = 170;

/** Générateur pseudo-aléatoire mulberry32, entre 0 et 1. */
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Polygone régulier de rayon 1. */
const polygon = (sides: number): Point[] =>
  Array.from({ length: sides }, (_, i) => {
    const angle = (i / sides) * 2 * Math.PI;
    return [Math.cos(angle), Math.sin(angle)];
  });

// La croix est faite de deux traits ; les autres formes sont fermées
const SHAPES: { lines: Point[][]; closed: boolean; scale: number }[] = [
  { lines: [polygon(3)], closed: true, scale: 1 },
  { lines: [polygon(18)], closed: true, scale: 0.6 },
  { lines: [polygon(4)], closed: true, scale: 1 },
  {
    lines: [
      [
        [-0.8, -0.8],
        [0.8, 0.8],
      ],
      [
        [0.8, -0.8],
        [-0.8, 0.8],
      ],
    ],
    closed: false,
    scale: 0.8,
  },
];

/** Silhouette du buste : rien n'est dessiné devant ni à travers le visage. */
function isBehindBust(x: number, y: number, margin: number) {
  const head =
    ((x - 380) / (225 + margin)) ** 2 + ((y - 365) / (322 + margin)) ** 2 < 1;
  const shoulders = y > 640 - margin && Math.abs(x - 400) < 380;
  return head || shoulders;
}

export function createShatter(seed = 7): ShatterLayer[] {
  const random = createRandom(seed);
  const layers = (["left", "right"] as const).flatMap((side) =>
    ([0, 1, 2] as const).map((depth): ShatterLayer => ({
      side,
      depth,
      edges: "",
      glass: "",
    })),
  );

  let placed = 0;
  while (placed < COUNT) {
    const angle = random() * 2 * Math.PI;
    // Dense contre le visage, clairsemé au loin
    const reach = random() ** 1.7;
    const x = CENTER[0] + Math.cos(angle) * (215 + reach * 400);
    const y = CENTER[1] + Math.sin(angle) * (300 + reach * 200);
    const { lines, closed, scale } = SHAPES[placed % SHAPES.length];
    // Les plus gros éclats restent près du visage, le lointain est poussière
    const size = (4 + random() ** 2.4 * 24 * (1 - reach) ** 1.5) * scale;
    if (isBehindBust(x, y, size) || y > 690 || y < -90) continue;

    // Rotation dans l'espace : la forme bascule comme un éclat en vol
    const spin = random() * 2 * Math.PI;
    const tilt = 0.3 + random() * 0.7;
    const stretch = 1 + random() * 0.5;
    const project = ([px, py]: Point) => {
      const rx = px * Math.cos(spin) - py * Math.sin(spin);
      const ry = (px * Math.sin(spin) + py * Math.cos(spin)) * tilt;
      // Étirée dans le sens de l'explosion
      const along = rx * size * stretch;
      const across = ry * size;
      const gx = x + along * Math.cos(angle) - across * Math.sin(angle);
      const gy = y + along * Math.sin(angle) + across * Math.cos(angle);
      return `${gx.toFixed(1)} ${gy.toFixed(1)}`;
    };

    const path = lines
      .map((line) => `M${line.map(project).join("L")}${closed ? "Z" : ""}`)
      .join("");

    const side = x < CENTER[0] + 20 ? "left" : "right";
    const depth = reach > 0.5 ? 0 : reach > 0.16 ? 1 : 2;
    const layer = layers.find((l) => l.side === side && l.depth === depth)!;
    layer.edges += path;
    if (closed) layer.glass += path;
    placed++;
  }

  return layers;
}
