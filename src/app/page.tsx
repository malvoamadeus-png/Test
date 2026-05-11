import { AddressBlock } from "@/components/AddressBlock";
import { CurveChart } from "@/components/CurveChart";
import { Header } from "@/components/Header";
import { MechanismGrid } from "@/components/MechanismGrid";
import { TradePanel } from "@/components/TradePanel";
import {
  BUY_CAP_SC,
  FINAL_STAGE_ENTRY,
  formatEth,
  formatPrice,
  formatSc,
  INITIAL_PRICE,
  quoteBuy,
  SOLD_OUT_COST,
  STARTING_SCALE_ETH,
  TOTAL_SUPPLY,
} from "@/lib/curve";

export default function Home() {
  const previewSold = quoteBuy(0, 1).endSold;
  const previewPrice = quoteBuy(0, 1).endPrice;

  return (
    <div className="min-h-screen bg-[#080b0d] text-slate-100">
      <Header />
      <main className="mx-auto w-full max-w-7xl overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
        <section className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_390px]">
          <div className="min-w-0 space-y-4">
            <div className="rounded-md border border-white/10 bg-[#0c1114] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                  <div className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-200">
                    SuperCycle / SC
                  </div>
                  <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-normal text-white sm:text-4xl">
                    A fixed-supply token distributed by a canonical Uniswap v4 curve.
                  </h1>
                  <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                    SC starts with 1,000,000 tokens and zero ETH in the canonical curve. Buys and sells use the same
                    continuous staged price function, with no fee and no admin withdrawal.
                  </p>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:w-[520px] xl:grid-cols-4">
                  <HeroMetric label="Total supply" value={`${formatSc(TOTAL_SUPPLY)} SC`} />
                  <HeroMetric label="Starting scale" value={`${formatEth(STARTING_SCALE_ETH)} ETH`} />
                  <HeroMetric label="Buy cap" value={`${formatSc(BUY_CAP_SC)} SC`} />
                  <HeroMetric label="Initial price" value={formatPrice(INITIAL_PRICE)} />
                </div>
              </div>
            </div>

            <CurveChart currentSold={previewSold} />
          </div>

          <TradePanel currentSold={previewSold} />
        </section>

        <section className="mt-4 grid gap-3 md:grid-cols-4">
          <StateCard label="Preview sold after 1 ETH" value={`${formatSc(previewSold)} SC`} detail="Current-stage reference state" />
          <StateCard label="Remaining inventory" value={`${formatSc(TOTAL_SUPPLY - previewSold)} SC`} detail="Canonical curve inventory" />
          <StateCard label="Marginal price" value={`${formatPrice(previewPrice)} ETH`} detail={`${(previewPrice / INITIAL_PRICE).toFixed(2)}x initial`} />
          <StateCard label="Final stage starts" value={`${formatSc(FINAL_STAGE_ENTRY)} SC`} detail={`Sold out near ${formatEth(SOLD_OUT_COST, 6)} ETH`} />
        </section>

        <section className="mt-8">
          <MechanismGrid />
        </section>

        <section className="mt-8">
          <AddressBlock />
        </section>
      </main>
    </div>
  );
}

function HeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-white/10 bg-white/[0.025] p-3">
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-1 break-words font-mono text-sm text-white">{value}</div>
    </div>
  );
}

function StateCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0 rounded-md border border-white/10 bg-[#0c1114] p-4">
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-2 break-words font-mono text-lg text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{detail}</div>
    </div>
  );
}
