# SuperCycle Website

English interface for the SuperCycle (`SC`) canonical Uniswap v4 curve.

Routes:

- `/`: current-stage curve visualization, mechanism summary, quote panel, and contract addresses.
- `/whitepaper`: standalone whitepaper page.

Until contracts are deployed, trade controls intentionally stay disabled and addresses remain `TBD`.

## Local Development

```bash
npm install
npm run dev -- --hostname 0.0.0.0 --port 3001
```

Open [http://localhost:3001](http://localhost:3001).

For local address testing, copy `.env.example` to `.env.local` and replace the `TBD` values. `.env.local` is ignored by Git.

```bash
cp .env.example .env.local
```

## Public Deployment Variables

The site reads deployed contract addresses from public Next.js environment variables:

```bash
NEXT_PUBLIC_SC_TOKEN=
NEXT_PUBLIC_SC_HOOK=
NEXT_PUBLIC_SC_ROUTER=
NEXT_PUBLIC_SC_LENS=
NEXT_PUBLIC_POOL_MANAGER=0x000000000004444c5dc75cB358380D2e3dE08A90
```

These values are public addresses, not secrets. They are exposed in the browser bundle by design.

## GitHub + Vercel Flow

Recommended setup:

1. Push this `web/` app to GitHub.
2. Import the GitHub repo in Vercel and set the project root to `web`.
3. Set the production environment variables listed above in Vercel.
4. Every push to the production branch creates a production deployment; every PR or non-production branch creates a preview deployment.

## Fast Address Update After Token Deployment

Fastest reliable path after mainnet deployment:

1. Copy the token, hook, router, and lens addresses from the deployment output.
2. Update `NEXT_PUBLIC_SC_TOKEN`, `NEXT_PUBLIC_SC_HOOK`, `NEXT_PUBLIC_SC_ROUTER`, and `NEXT_PUBLIC_SC_LENS` in Vercel Production environment variables.
3. Redeploy the latest production deployment in Vercel.
4. Check the homepage `Contract Addresses` panel.

No code change is required when addresses are stored in Vercel env vars. Because `NEXT_PUBLIC_*` variables are compiled into the Next.js build, a redeploy is required after changing them.

Alternative source-controlled path:

- Commit public addresses into a tracked config file and push to GitHub.
- Vercel will deploy from that commit automatically.

The env-var path is better for launch because it avoids a code commit while still keeping the deployed addresses explicit and reproducible in Vercel.

## Verification

```bash
npm run build
npm run verify:site
```

`verify:site` expects the dev server to be running at `http://localhost:3001` unless `SUPERCYCLE_SITE_URL` is set.
