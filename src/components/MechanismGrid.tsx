import { CircleDollarSign, LockKeyhole, Repeat2, Shield, WalletCards } from "lucide-react";

const items = [
  {
    icon: WalletCards,
    title: "1,000,000 SC fixed supply",
    text: "The full supply enters the canonical curve at launch. No minting schedule exists after deployment.",
  },
  {
    icon: CircleDollarSign,
    title: "10 ETH starting scale",
    text: "The first marginal price is set by a 10 ETH scale across the fixed 1,000,000 SC supply.",
  },
  {
    icon: Repeat2,
    title: "Same curve both ways",
    text: "Buy and sell pricing uses the same continuous integral, with sells walking the curve in reverse.",
  },
  {
    icon: Shield,
    title: "5% canonical buy cap",
    text: "Each recipient can buy up to 50,000 SC from the canonical v4 curve. Selling does not reset the cap.",
  },
  {
    icon: LockKeyhole,
    title: "No admin controls",
    text: "The intended deployment has no pause, no upgrade path, no owner withdrawal, and no post-launch curve edits.",
  },
];

export function MechanismGrid() {
  return (
    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <article key={item.title} className="rounded-md border border-white/10 bg-[#0c1114] p-4">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-emerald-300/20 bg-emerald-300/8">
              <item.icon className="h-4 w-4 text-emerald-200" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
