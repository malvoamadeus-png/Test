"use client";

import { useMemo, useState } from "react";
import {
  costToSold,
  formatEth,
  formatPrice,
  formatSc,
  INITIAL_PRICE,
  priceAt,
  stageAt,
  STAGE_COUNT,
  STAGE_WIDTH,
  TOTAL_SUPPLY,
} from "@/lib/curve";

const width = 900;
const height = 360;
const padding = { top: 22, right: 28, bottom: 42, left: 54 };

type StagePoint = {
  sold: number;
  price: number;
  multiple: number;
  cumulativeEth: number;
  stage: number;
  position: number;
};

function getStageRange(sold: number) {
  const boundedSold = Math.max(0, Math.min(TOTAL_SUPPLY, sold));
  const stageIndex = Math.min(STAGE_COUNT - 1, Math.floor(boundedSold / STAGE_WIDTH));
  const start = stageIndex * STAGE_WIDTH;
  const end = Math.min(TOTAL_SUPPLY, start + STAGE_WIDTH);
  return { boundedSold, stageIndex, start, end, span: end - start };
}

function getStagePoint(sold: number, stageStart: number, stageSpan: number): StagePoint {
  const boundedSold = Math.max(stageStart, Math.min(TOTAL_SUPPLY, sold));
  const price = priceAt(boundedSold);
  return {
    sold: boundedSold,
    price,
    multiple: price / INITIAL_PRICE,
    cumulativeEth: costToSold(boundedSold),
    stage: stageAt(boundedSold),
    position: stageSpan === 0 ? 0 : ((boundedSold - stageStart) / stageSpan) * 100,
  };
}

function buildStagePoints(stageStart: number, stageEnd: number, samples = 240) {
  const points: StagePoint[] = [];
  const span = stageEnd - stageStart;
  for (let index = 0; index <= samples; index += 1) {
    const sold = stageStart + (span * index) / samples;
    points.push(getStagePoint(sold, stageStart, span));
  }
  return points;
}

function xScale(sold: number, stageStart: number, stageEnd: number) {
  const ratio = (sold - stageStart) / (stageEnd - stageStart);
  return padding.left + Math.max(0, Math.min(1, ratio)) * (width - padding.left - padding.right);
}

function yScale(multiple: number, minMultiple: number, maxMultiple: number) {
  const usable = height - padding.top - padding.bottom;
  const minLog = Math.log10(Math.max(Number.EPSILON, minMultiple));
  const maxLog = Math.log10(Math.max(Number.EPSILON, maxMultiple));
  const valueLog = Math.log10(Math.max(Number.EPSILON, multiple));
  const normalized = maxLog === minLog ? 0 : (valueLog - minLog) / (maxLog - minLog);
  return padding.top + (1 - normalized) * usable;
}

export function CurveChart({ currentSold = 0 }: { currentSold?: number }) {
  const [hoverSold, setHoverSold] = useState<number | null>(null);
  const { boundedSold, stageIndex, start: stageStart, end: stageEnd, span: stageSpan } = getStageRange(currentSold);
  const points = useMemo(() => buildStagePoints(stageStart, stageEnd), [stageEnd, stageStart]);
  const minMultiple = points[0].multiple;
  const maxMultiple = points[points.length - 1].multiple;
  const currentPrice = getStagePoint(boundedSold, stageStart, stageSpan);

  const path = points
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command} ${xScale(point.sold, stageStart, stageEnd).toFixed(2)} ${yScale(
        point.multiple,
        minMultiple,
        maxMultiple,
      ).toFixed(2)}`;
    })
    .join(" ");

  const hovered = hoverSold === null ? currentPrice : getStagePoint(hoverSold, stageStart, stageSpan);
  const markerX = xScale(hovered.sold, stageStart, stageEnd);
  const markerY = yScale(hovered.multiple, minMultiple, maxMultiple);
  const currentX = xScale(currentPrice.sold, stageStart, stageEnd);

  return (
    <div className="overflow-hidden rounded-md border border-white/10 bg-[#0c1114]">
      <div className="flex flex-col gap-3 border-b border-white/10 px-4 py-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white">Current Stage Curve</h2>
          <p className="mt-1 text-xs text-slate-400">
            Active 100,000 SC segment only. Marker shows the current sold position in this stage.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <Metric label="Stage" value={`${stageIndex + 1}/${STAGE_COUNT}`} />
          <Metric label="Position" value={`${hovered.position.toFixed(2)}%`} />
          <Metric label="Price" value={formatPrice(hovered.price)} />
          <Metric label="Cost" value={`${formatEth(hovered.cumulativeEth)} ETH`} />
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="SuperCycle price curve"
          className="block min-w-[720px] md:min-w-0 md:w-full"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const svgX = ((event.clientX - rect.left) / rect.width) * width;
            const plotRatio = Math.min(
              1,
              Math.max(0, (svgX - padding.left) / (width - padding.left - padding.right)),
            );
            setHoverSold(stageStart + plotRatio * stageSpan);
          }}
          onMouseLeave={() => setHoverSold(null)}
        >
          <defs>
            <linearGradient id="curveStroke" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="48%" stopColor="#f7c948" />
              <stop offset="100%" stopColor="#fb7185" />
            </linearGradient>
            <linearGradient id="curveFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#5eead4" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width={width} height={height} fill="#0c1114" />

          {[0, 1, 2, 3, 4].map((tick) => {
            const y = padding.top + ((height - padding.top - padding.bottom) * tick) / 4;
            return (
              <line
                key={tick}
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="rgba(255,255,255,0.07)"
              />
            );
          })}

          {Array.from({ length: STAGE_COUNT + 1 }).map((_, index) => {
            const sold = stageStart + (stageSpan * index) / STAGE_COUNT;
            return (
              <g key={sold}>
                <line
                  x1={xScale(sold, stageStart, stageEnd)}
                  x2={xScale(sold, stageStart, stageEnd)}
                  y1={padding.top}
                  y2={height - padding.bottom}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="2 7"
                />
                {(index === 0 || index === 5 || index === STAGE_COUNT) && (
                  <text
                    x={xScale(sold, stageStart, stageEnd)}
                    y={height - 16}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px]"
                  >
                    {formatSc(sold / 1_000, sold % 1_000 === 0 ? 0 : 1)}k
                  </text>
                )}
              </g>
            );
          })}

          <path
            d={`${path} L ${xScale(stageEnd, stageStart, stageEnd)} ${height - padding.bottom} L ${padding.left} ${
              height - padding.bottom
            } Z`}
            fill="url(#curveFill)"
          />
          <path d={path} fill="none" stroke="url(#curveStroke)" strokeWidth="3.5" strokeLinecap="round" />

          <line
            x1={currentX}
            x2={currentX}
            y1={padding.top}
            y2={height - padding.bottom}
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          <circle cx={markerX} cy={markerY} r="5.5" fill="#ffffff" stroke="#0c1114" strokeWidth="2" />

          <g transform={`translate(${Math.min(width - 260, Math.max(70, markerX + 12))} ${Math.max(38, markerY - 28)})`}>
            <rect width="206" height="86" rx="6" fill="rgba(5,8,10,0.92)" stroke="rgba(255,255,255,0.14)" />
            <text x="12" y="22" className="fill-white text-[12px] font-semibold">
              Stage {stageIndex + 1}: {hovered.position.toFixed(2)}%
            </text>
            <text x="12" y="42" className="fill-slate-300 text-[11px]">
              Price {formatPrice(hovered.price)} ETH / SC
            </text>
            <text x="12" y="60" className="fill-slate-300 text-[11px]">
              {formatSc(hovered.sold)} SC sold
            </text>
            <text x="12" y="77" className="fill-slate-400 text-[11px]">
              {formatEth(hovered.cumulativeEth)} ETH cumulative
            </text>
          </g>

          <text x={padding.left} y="16" className="fill-slate-500 text-[11px]">
            {maxMultiple.toFixed(2)}x
          </text>
          <text x={padding.left} y={height - padding.bottom + 28} className="fill-slate-500 text-[11px]">
            Stage sold supply
          </text>
        </svg>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-0.5 break-words font-mono text-xs text-slate-200">{value}</div>
    </div>
  );
}
