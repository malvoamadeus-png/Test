export type CurvePoint = {
  sold: number;
  price: number;
  multiple: number;
  cumulativeEth: number;
  stage: number;
};

export type CurveQuote = {
  amountOut: number;
  endSold: number;
  endPrice: number;
  endMultiple: number;
  endStage: number;
  cumulativeEth: number;
};

export const TOTAL_SUPPLY = 1_000_000;
export const STAGE_COUNT = 10;
export const STAGE_WIDTH = 100_000;
export const STARTING_SCALE_ETH = 10;
export const INITIAL_PRICE = STARTING_SCALE_ETH / TOTAL_SUPPLY;
export const STAGE_MULTIPLIER = 2.2616589318302127;
export const BUY_CAP_SC = 50_000;
export const FINAL_STAGE_ENTRY = 900_000;
export const SOLD_OUT_COST = 4_524.948693126335;

export const designSamples = [
  { ethIn: 0.1, scSold: 9_972.414, stage: "1", multiple: 1.011 },
  { ethIn: 0.35, scSold: 32_663.683, stage: "1", multiple: 1.252 },
  { ethIn: 0.6, scSold: 50_087.807, stage: "1", multiple: 1.633 },
  { ethIn: 1, scSold: 71_469.932, stage: "1", multiple: 2.08 },
  { ethIn: 5, scSold: 193_757.506, stage: "2", multiple: 5.109 },
  { ethIn: 10, scSold: 267_318.445, stage: "3", multiple: 10.276 },
  { ethIn: 50, scSold: 454_122.295, stage: "5", multiple: 45.209 },
  { ethIn: 100, scSold: 537_968.568, stage: "6", multiple: 80.3 },
  { ethIn: 500, scSold: 733_737.072, stage: "8", multiple: 385.131 },
  { ethIn: 1_000, scSold: 816_801.99, stage: "9", multiple: 715.905 },
  { ethIn: 2_000, scSold: 900_000, stage: "10", multiple: 1548.26 },
  { ethIn: SOLD_OUT_COST, scSold: TOTAL_SUPPLY, stage: "Sold out", multiple: 3501.637 },
];

export function smootherStep(t: number) {
  return 6 * t ** 5 - 15 * t ** 4 + 10 * t ** 3;
}

export function smootherStepIntegral(t: number) {
  return t ** 6 - 3 * t ** 5 + 2.5 * t ** 4;
}

export function priceAnchor(index: number) {
  return INITIAL_PRICE * STAGE_MULTIPLIER ** index;
}

export function stageAt(sold: number) {
  if (sold >= TOTAL_SUPPLY) return STAGE_COUNT;
  return Math.floor(Math.max(0, sold) / STAGE_WIDTH) + 1;
}

export function priceAt(sold: number) {
  if (sold >= TOTAL_SUPPLY) return priceAnchor(STAGE_COUNT);
  const stage = Math.floor(Math.max(0, sold) / STAGE_WIDTH);
  const stageStart = stage * STAGE_WIDTH;
  const t = (sold - stageStart) / STAGE_WIDTH;
  return priceAnchor(stage) + (priceAnchor(stage + 1) - priceAnchor(stage)) * smootherStep(t);
}

export function costToSold(sold: number) {
  const bounded = Math.max(0, Math.min(TOTAL_SUPPLY, sold));
  let remaining = bounded;
  let total = 0;
  let stage = 0;

  while (remaining > 0 && stage < STAGE_COUNT) {
    const amount = Math.min(STAGE_WIDTH, remaining);
    const t = amount / STAGE_WIDTH;
    total +=
      STAGE_WIDTH *
      (priceAnchor(stage) * t +
        (priceAnchor(stage + 1) - priceAnchor(stage)) * smootherStepIntegral(t));
    remaining -= amount;
    stage += 1;
  }

  return total;
}

export function soldForEth(ethIn: number) {
  if (ethIn <= 0) return 0;
  if (ethIn >= SOLD_OUT_COST) return TOTAL_SUPPLY;

  let low = 0;
  let high = TOTAL_SUPPLY;
  for (let i = 0; i < 100; i += 1) {
    const mid = (low + high) / 2;
    if (costToSold(mid) <= ethIn) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

export function quoteBuy(currentSold: number, ethIn: number): CurveQuote {
  const startCost = costToSold(currentSold);
  const endSold = soldForEth(startCost + Math.max(0, ethIn));
  const amountOut = Math.max(0, endSold - currentSold);
  const endPrice = priceAt(endSold);
  return {
    amountOut,
    endSold,
    endPrice,
    endMultiple: endPrice / INITIAL_PRICE,
    endStage: stageAt(endSold),
    cumulativeEth: costToSold(endSold),
  };
}

export function quoteSell(currentSold: number, scIn: number): CurveQuote {
  const endSold = Math.max(0, currentSold - Math.max(0, scIn));
  const amountOut = Math.max(0, costToSold(currentSold) - costToSold(endSold));
  const endPrice = priceAt(endSold);
  return {
    amountOut,
    endSold,
    endPrice,
    endMultiple: endPrice / INITIAL_PRICE,
    endStage: stageAt(endSold),
    cumulativeEth: costToSold(endSold),
  };
}

export function buildCurvePoints(step = 5_000): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let sold = 0; sold <= TOTAL_SUPPLY; sold += step) {
    const price = priceAt(sold);
    points.push({
      sold,
      price,
      multiple: price / INITIAL_PRICE,
      cumulativeEth: costToSold(sold),
      stage: stageAt(sold),
    });
  }

  if (points[points.length - 1]?.sold !== TOTAL_SUPPLY) {
    const price = priceAt(TOTAL_SUPPLY);
    points.push({
      sold: TOTAL_SUPPLY,
      price,
      multiple: price / INITIAL_PRICE,
      cumulativeEth: costToSold(TOTAL_SUPPLY),
      stage: STAGE_COUNT,
    });
  }

  return points;
}

export function formatSc(value: number, digits = 0) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

export function formatEth(value: number, digits = 4) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: value < 1 ? Math.min(digits, 6) : 0,
  }).format(value);
}

export function formatPrice(value: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 10,
    maximumFractionDigits: 16,
  });
}
