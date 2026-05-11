"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Info, ShieldCheck } from "lucide-react";
import {
  BUY_CAP_SC,
  costToSold,
  formatEth,
  formatPrice,
  formatSc,
  quoteBuy,
  quoteSell,
  TOTAL_SUPPLY,
} from "@/lib/curve";
import { isDeploymentConfigured } from "@/lib/deployment";

type Mode = "buy" | "sell";

export function TradePanel({ currentSold = 0 }: { currentSold?: number }) {
  const [mode, setMode] = useState<Mode>("buy");
  const [buyEth, setBuyEth] = useState("1");
  const [sellSc, setSellSc] = useState("1000");

  const buyQuote = useMemo(() => quoteBuy(currentSold, Number(buyEth) || 0), [buyEth, currentSold]);
  const sellQuote = useMemo(() => quoteSell(currentSold, Number(sellSc) || 0), [sellSc, currentSold]);

  const cumulativeEth = costToSold(currentSold);
  const capUsed = 0;
  const capRemaining = BUY_CAP_SC - capUsed;

  return (
    <div className="min-w-0 rounded-md border border-white/10 bg-[#0c1114]">
      <div className="flex border-b border-white/10 p-2">
        <button
          type="button"
          onClick={() => setMode("buy")}
          className={`h-9 flex-1 rounded-md text-sm font-medium transition ${
            mode === "buy" ? "bg-emerald-300 text-[#06110f]" : "text-slate-400 hover:text-white"
          }`}
        >
          Buy SC
        </button>
        <button
          type="button"
          onClick={() => setMode("sell")}
          className={`h-9 flex-1 rounded-md text-sm font-medium transition ${
            mode === "sell" ? "bg-rose-300 text-[#16080b]" : "text-slate-400 hover:text-white"
          }`}
        >
          Sell SC
        </button>
      </div>

      <div className="space-y-4 p-4">
        <div className="flex items-center gap-2 rounded-md border border-amber-300/20 bg-amber-300/8 px-3 py-2 text-xs text-amber-100">
          <Info className="h-4 w-4 shrink-0" />
          <span>
            {isDeploymentConfigured
              ? "Mainnet contracts are deployed. Wallet execution is not connected in this interface yet."
              : "Trading is disabled until deployment. Quotes use the finalized curve constants."}
          </span>
        </div>

        {mode === "buy" ? (
          <QuoteInput
            label="You pay"
            suffix="ETH"
            value={buyEth}
            onChange={setBuyEth}
            helper="Exact-input buy routed through the canonical v4 hook."
          />
        ) : (
          <QuoteInput
            label="You sell"
            suffix="SC"
            value={sellSc}
            onChange={setSellSc}
            helper="Sells follow the same curve in reverse."
          />
        )}

        <div className="grid place-items-center">
          <div className="grid h-9 w-9 place-items-center rounded-md border border-white/10 bg-white/[0.04]">
            <ArrowDownUp className="h-4 w-4 text-slate-300" />
          </div>
        </div>

        {mode === "buy" ? (
          <QuoteOutput
            label="Estimated output"
            value={`${formatSc(buyQuote.amountOut, 3)} SC`}
            subvalue={`Ends at stage ${buyQuote.endStage}, ${buyQuote.endMultiple.toFixed(2)}x initial`}
          />
        ) : (
          <QuoteOutput
            label="Estimated output"
            value={`${formatEth(sellQuote.amountOut, 6)} ETH`}
            subvalue={`Ends at stage ${sellQuote.endStage}, ${sellQuote.endMultiple.toFixed(2)}x initial`}
          />
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <SmallStat label="Marginal price" value={`${formatPrice(mode === "buy" ? buyQuote.endPrice : sellQuote.endPrice)} ETH`} />
          <SmallStat label="Slippage guard" value="Exact quote before tx" />
          <SmallStat label="Wallet cap left" value={`${formatSc(capRemaining)} SC`} />
          <SmallStat label="Quote source" value="SuperCycle Lens" />
        </div>

        <button
          type="button"
          disabled
          className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-white/10 px-4 text-sm font-semibold text-slate-300"
        >
          <ShieldCheck className="h-4 w-4" />
          {isDeploymentConfigured ? "Mainnet deployed" : "Deployment pending"}
        </button>

        <div className="rounded-md border border-white/10 bg-white/[0.025] p-3 text-xs leading-5 text-slate-400">
          Canonical state preview: {formatSc(currentSold)} SC sold,{" "}
          {formatSc(TOTAL_SUPPLY - currentSold)} SC remaining, {formatEth(cumulativeEth)} ETH cumulative curve cost.
        </div>
      </div>
    </div>
  );
}

function QuoteInput({
  label,
  suffix,
  value,
  onChange,
  helper,
}: {
  label: string;
  suffix: string;
  value: string;
  onChange: (value: string) => void;
  helper: string;
}) {
  return (
    <label className="block rounded-md border border-white/10 bg-[#090d10] p-3">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <div className="mt-2 flex items-center gap-2">
        <input
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent font-mono text-2xl text-white outline-none"
        />
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-xs text-slate-300">
          {suffix}
        </span>
      </div>
      <span className="mt-2 block text-xs text-slate-500">{helper}</span>
    </label>
  );
}

function QuoteOutput({ label, value, subvalue }: { label: string; value: string; subvalue: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-[#090d10] p-3">
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="mt-2 font-mono text-2xl text-white">{value}</div>
      <div className="mt-2 text-xs text-slate-500">{subvalue}</div>
    </div>
  );
}

function SmallStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-white/10 bg-white/[0.025] p-3">
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-1 break-words font-mono text-xs text-slate-200">{value}</div>
    </div>
  );
}
