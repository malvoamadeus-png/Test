import { AddressBlock } from "@/components/AddressBlock";
import { Header } from "@/components/Header";

const sections = [
  {
    title: "Abstract",
    body: [
      "SuperCycle (SC) is a fixed-supply Ethereum mainnet token distributed through a canonical Uniswap v4 price curve. The curve starts with the full 1,000,000 SC inventory and a 10 ETH starting scale.",
      "Users can buy SC from the v4 hook curve with ETH and sell SC back to the same curve for ETH. Buying and selling use the same continuous price function in opposite directions.",
    ],
  },
  {
    title: "Fixed Supply",
    body: [
      "The total supply is permanently fixed at 1,000,000 SC. There is no inflation schedule, no post-deployment minting, and no transfer tax.",
      "The initial canonical v4 curve inventory is the full token supply.",
    ],
  },
  {
    title: "Canonical Uniswap v4 Curve",
    body: [
      "At launch, the canonical v4 hook curve controls 1,000,000 SC. The initial marginal price is 0.00001 ETH per SC, derived from a 10 ETH scale over the fixed supply.",
      "When users buy, ETH enters through Uniswap v4 settlement and SC leaves the curve inventory. When users sell, SC returns through Uniswap v4 settlement and ETH leaves according to the reverse curve integral.",
      "The curve has no fee, no owner withdrawal, and no post-launch parameter changes in the intended deployment.",
    ],
  },
  {
    title: "Stage-Based Smooth Price Function",
    body: [
      "The curve tracks net sold supply: s = 1,000,000 - canonical curve SC inventory. The supply range is split into ten stages of 100,000 SC each.",
      "Each stage has a price anchor. The first anchor is the initial price, and each next anchor is approximately 2.2616589318x higher than the previous anchor.",
      "Within each stage, the curve uses H(t) = 6t^5 - 15t^4 + 10t^3. This creates a continuous staged curve where each segment starts slowly, accelerates, and then smoothly connects to the next stage.",
    ],
  },
  {
    title: "Buying",
    body: [
      "Buying is priced by integrating the curve over the amount of SC purchased. Large buys can cross multiple stages and must be priced across every crossed segment.",
      "Reference cumulative results: 10 ETH buys about 267,318 SC, 50 ETH buys about 454,122 SC, 100 ETH buys about 537,969 SC, and the final stage starts at 900,000 SC around 2,000 ETH cumulative cost.",
    ],
  },
  {
    title: "Selling",
    body: [
      "Selling follows the same curve in reverse. There is no sell fee. If a user buys and immediately sells at the same curve state, the only expected loss is network gas.",
      "The curve can sell out because total supply is fixed. When inventory reaches 0 SC, buys stop until users sell SC back into the canonical curve. Sells remain available.",
    ],
  },
  {
    title: "Address-Level Buy Cap",
    body: [
      "Each address can buy at most 5% of the total supply from the canonical v4 curve, equal to 50,000 SC.",
      "The cap is based on historical cumulative buys from the canonical curve. Selling does not restore the cap, and transfers do not affect it.",
      "This is a simple onchain distribution rule. It does not prevent multi-address accumulation.",
    ],
  },
  {
    title: "Contract Immutability",
    body: [
      "The intended protocol has no pause function, no owner withdrawal, no upgradeable proxy, no post-deployment curve changes, no blacklist, and no ERC-20 transfer restrictions.",
      "Curve constants, supply, buy cap, and settlement rules should be immutable after deployment.",
    ],
  },
  {
    title: "Risks and Limitations",
    body: [
      "The canonical v4 curve does not guarantee external market prices. External pools may trade above or below the canonical curve.",
      "The address-level buy cap can be bypassed by using multiple addresses. Smart contract bugs can cause loss of funds. Ethereum mainnet gas costs may be high.",
      "This website is not an audit, legal opinion, or financial advice.",
    ],
  },
];

export default function WhitepaperPage() {
  return (
    <div className="min-h-screen bg-[#080b0d] text-slate-100">
      <Header />
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <article className="rounded-md border border-white/10 bg-[#0c1114] p-5 sm:p-8">
          <div className="border-b border-white/10 pb-6">
            <div className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-200">
              SuperCycle Whitepaper
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-normal text-white sm:text-4xl">
              Fixed-Supply Canonical v4 Curve
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400">
              A concise specification for SC, its Uniswap v4-native custom curve, and the boundaries of the canonical
              route.
            </p>
          </div>

          <div className="mt-8 space-y-9">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-semibold text-white">{section.title}</h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-slate-400">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <AddressBlock />
          <div className="rounded-md border border-white/10 bg-[#0c1114] p-4">
            <h2 className="text-sm font-semibold text-white">Canonical Route</h2>
            <div className="mt-3 space-y-2 font-mono text-xs text-slate-300">
              <RouteStep text="Website" />
              <RouteStep text="SuperCycleRouter" />
              <RouteStep text="Uniswap v4 PoolManager" />
              <RouteStep text="SuperCycleV4Hook" />
              <RouteStep text="SuperCycleCurveMath" />
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function RouteStep({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.025] px-3 py-2">
      {text}
    </div>
  );
}
