import { CONTRACT_ADDRESSES } from "@/lib/deployment";

const rows = [
  ["SC Token", CONTRACT_ADDRESSES.token],
  ["Canonical v4 Hook", CONTRACT_ADDRESSES.hook],
  ["SuperCycle Router", CONTRACT_ADDRESSES.router],
  ["Lens", CONTRACT_ADDRESSES.lens],
  ["Uniswap v4 PoolManager", CONTRACT_ADDRESSES.poolManager],
];

export function AddressBlock() {
  return (
    <div className="rounded-md border border-white/10 bg-[#0c1114] p-4">
      <h2 className="text-sm font-semibold text-white">Contract Addresses</h2>
      <div className="mt-3 divide-y divide-white/8">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-2 sm:grid-cols-[180px_1fr] sm:gap-4">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="break-all font-mono text-xs text-slate-300">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
