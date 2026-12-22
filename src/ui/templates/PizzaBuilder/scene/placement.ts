import { Topping, TOPPING_IDS } from "@/lib/pizza/config";
import { TOPPING_COUNT } from "./constants";

export interface IPiece {
  /** Position on a disc with a radius of 1. */
  x: number;
  z: number;
  spin: number;
  tiltX: number;
  tiltZ: number;
  scale: number;
}

/** A small seeded generator, so a pizza looks the same on every visit. */
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const CANDIDATES = 40;

/**
 * Spreads all toppings with Mitchell's best-candidate algorithm: each piece
 * takes the emptiest of a few random spots. The first pieces are always spread
 * evenly, so smaller pizzas can simply use the beginning of the list.
 */
const createPlacement = (): Record<Topping, IPiece[]> => {
  const random = createRandom(11);
  const taken: IPiece[] = [];

  return Object.fromEntries(
    TOPPING_IDS.map((id) => {
      const pieces: IPiece[] = [];

      for (let i = 0; i < TOPPING_COUNT[id].large; i++) {
        let best = { x: 0, z: 0 };
        let bestScore = -1;

        for (let c = 0; c < CANDIDATES; c++) {
          const angle = random() * Math.PI * 2;
          const radius = Math.sqrt(random());
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const distanceTo = (piece: IPiece) =>
            Math.hypot(piece.x - x, piece.z - z);
          // Pieces of the same kind keep further apart than different ones.
          const score = Math.min(
            ...pieces.map(distanceTo),
            ...taken.map((piece) => distanceTo(piece) * 2.2),
            2
          );

          if (score > bestScore) {
            best = { x, z };
            bestScore = score;
          }
        }

        pieces.push({
          ...best,
          spin: random() * Math.PI * 2,
          tiltX: (random() - 0.5) * 0.12,
          tiltZ: (random() - 0.5) * 0.12,
          scale: 0.92 + random() * 0.16,
        });
      }

      taken.push(...pieces);
      return [id, pieces];
    })
  ) as Record<Topping, IPiece[]>;
};

export const PLACEMENT = createPlacement();
