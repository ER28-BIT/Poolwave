# Poolwave by MeasureTwice

An interactive 3D map of liquidity across Solana trading pools. Compare where liquidity sits with where swaps are happening. A large, quiet pool and a small, active one look different even when they trade the same pair.

## Run in a minute

With Python 3, run `python3 -m http.server 5173 --directory dist` from this folder. Open [Poolwave](http://localhost:5173/). The prebuilt site needs no API key or wallet. Any static host can serve the contents of `dist/` over HTTPS.

1. Select SOL, JitoSOL, JUP, BONK or USDC. SOL uses its wrapped mint.
2. Tap a sphere or use the arrows to compare pools, then follow the exchange link to inspect the exact pool. Drag horizontally to rotate or use the controls to zoom, reset and pause.
3. Use **Snapshot** to save a timestamped 1200 × 675 PNG. **Copy live link** opens the selected token and pool at its latest available values. The recipient needs access to the same host. Localhost links only work locally.
4. To make a portable version, run `python3 portable.py` and open Poolwave.html. In this edition the PNG still works and the pool link opens GeckoTerminal directly.

## How CoinGecko API is used

Poolwave reads CoinGecko's public [GeckoTerminal API](https://api.geckoterminal.com/docs/index.html) directly. The map requests `/api/v2/networks/solana/tokens/{mint}/pools?page=1` on entry, token change and every minute while visible. It ranks priced pools from this page by 24-hour USD volume, showing up to five. A shared pool can replace the fifth via `/networks/solana/pools/{address}` after checking its mint. An unavailable shared pool triggers a warning.

- Radius uses the cube root of reported USD reserves relative to the largest visible pool, with a minimum size and perspective adjustment. Compare numeric values across tokens. Colors distinguish pools.
- Pulse frequency scales logarithmically with the five-minute swap count. This represents aggregate activity, not individual trade events. Buy and sell counts refer to the first token of the pair.
- The selected mint determines base or quote USD price. The 24-hour percentage appears only for base assets. The chart requests up to 24 hourly USD closes via `/networks/solana/pools/{address}/ohlcv/hour` and caches history for five minutes. If history is missing, the view displays buy and sell counts instead.
- **Live** indicates a successful pool response and UTC retrieval time. Provider data may be cached. **Saved** indicates an earlier response with its retrieval time. Timestamped responses in dist/data support immediate first paint and outages. Press the timestamp to refresh.
- This is a read-only view of indexed Solana data. Pool reserves are not a guarantee of execution price. There is no trading or signing functionality.

## Cloudflare deployment

The existing poolwave Worker serves dist/ as static assets. Build with npm ci && npm run build and deploy with npm run deploy. See [DEPLOY.md](DEPLOY.md) for Git connection and validation steps.

## Development

Run `npm ci` then `npm run build` to rebuild dist/app.js from app.js and scene.js with esbuild and Three.js. The CSS, HTML, mint list, fonts, textures, notices and saved data live in dist. WebGL 2 renders the spheres where available. A canvas fallback uses the same materials. Reduced-motion preferences are respected.

## How Solana is used

Poolwave identifies each asset by its Solana mint and each market by its on-chain pool address. Green particles spiral inward for buys and pink particles outward for sells of the base token. Particle count scales logarithmically, with rounded buy and sell proportions. Select a sphere for exact aggregate counts.

## Demo

[Open Poolwave](https://poolwave.measuretwice.xyz/) · [Explore JitoSOL pools](https://poolwave.measuretwice.xyz/?token=JitoSOL)

The GIFs below use saved CoinGecko / GeckoTerminal data. Live values change. Select **Snapshot** to save a timestamped PNG or create an eight-second MP4.

![SOL pool activity](media/SOL.gif)
![JitoSOL pool activity](media/JitoSOL.gif)

## Roadmap

Optional Solana compressed NFT attestations could record a snapshot digest, pool address, data source and observation time. This is future work. The hosted app exports PNG images and MP4 clips and shares links to individual pools.

## Share and install

On the hosted site, select Snapshot and Create 8s MP4. Save the file, open Post on X and attach it manually. The link opens current pool data while the video preserves the observed values. Video encoding runs locally with WebAssembly. The standalone file supports PNG only.

Install from a supporting browser's menu or the Install button when offered. On iOS use Safari's Share menu and Add to Home Screen. The service worker caches the interface and saved pool data. Live updates and first-time encoder loading need connectivity.

Poolwave is developed by MeasureTwice as part of its blockchain development and learning services.

## StakeLens assessment link

Run the StakeLens API on port 3000 and Poolwave on localhost, then select
SOL, JitoSOL, JUP or BONK and a pool. **Assess exit cost** opens the browser
assessment with the explicit asset and pool address as context. USDC has
no exit link because it is the quote currency. StakeLens obtains its execution quote
independently of the selected Poolwave pool.

On the hosted Poolwave site, the link appears only after the
`stakelens-origin` meta tag in `dist/index.html` is set to the HTTPS origin
of a deployed StakeLens service.

## Private discovery totals

Cloudflare serves matching static assets directly. The Worker handles a separate
signed POST for the StakeLens public pilot. The endpoint rejects unsigned
requests. Only the verification key is public. The dedicated Ed25519 signing
key belongs in the StakeLens service configuration and must never be bundled
with Poolwave. Rotate the verification key with the signer.

The SQLite Durable Object retains the current and preceding 29 UTC dates.
A daily alarm deletes expired rows. Each row records a UTC day, random server
process ID, fixed event name and cumulative count. It receives no visitor
identifiers, wallets, quotes or reports. Retried updates can only raise that
process's total. Reads return only daily aggregates. Run
`node --test test/*.cjs` after `npm ci` to test the handoff and restart behavior.
Keep the namespace and migration history when deploying updates.

## Mint search and pool evidence

Choose **Find mint** or paste any base58 Solana mint in the asset picker.
Shared links accept `?mint=<address>` and `?token=<address>`. Matching a
known mint retains its existing asset features. Other addresses use the
GeckoTerminal Solana feed with a DEX Screener fallback. Address syntax
does not prove a token exists. Empty results never substitute SOL. Usage
events group custom mints as `custom`. They do not include the typed address.

The map still sizes spheres by the selected feed metric. Each badge and
the **Pool depth** panel refer to a specific pool address. Public GET
`/api/pool-evidence?ids=<pool1>,<pool2>` accepts up to five distinct pool
addresses. The Worker reads Solana at confirmed commitment. A discovery
read determines account addresses. The second read must match the
program, configuration, mints and vaults and contains the pool, its vaults,
mint decimals, fee configuration, current tick array where applicable and
slot clock together. Responses cache for 20 seconds. Saved data and
replays do not use live badges. Results expire within 90 seconds.

- A check mark means measured reference assets cover at least 40% of
  reported USD liquidity if one side qualifies, or 80% if both qualify.
  These are Poolwave screening thresholds, chosen to allow a 20% tolerance
  around a balanced pool. Above 120% is a mismatch. Low coverage can reflect
  one-sided positions. A question mark means the check is unavailable.
- Wrapped SOL uses a recent Coinbase Exchange SOL-USD trade. USDC and USDT
  use a nominal dollar. Other mints contribute no reference value even
  when their symbols match. Vault evidence cannot certify a token, lock,
  redeemability, price or exit. Displayed balances deduct known protocol
  and fund fees or pending PnL where applicable. They can include LP fees.
- Raydium AMM v4 and CPMM use the constant product reserve model.
  Orca Whirlpools and Raydium CLMM walk the current array in the sell
  direction. The model stops at incomplete coverage, a gap, or a vault
  limit. It estimates spot deviation including the pool fee. It does not
  route, sign or place trades. Variable fees, unsupported order types,
  Token-2022 extensions and PumpSwap do not get a simulated fill.
  Other programs remain unverified.

Layout references are Raydium SDK v2 (CLMM, CPMM and liquidity layouts),
Orca whirlpools-client v7 and the PumpSwap IDL. Update the layout guards
and regression checks before supporting new program versions.

Run `node --test *.test.mjs test/*.test.cjs`, `npm run build` and
`npm run deploy:check` before release.

If the main RPC cannot serve a batch, PublicNode reads one pool at a time
to stay within its ten-account limit. If the Worker is unreachable the
browser can perform that same read directly. As with the market feed, the
public data providers can see network requests. No account cookies or
page URL accompany the direct requests. Coinbase Exchange supplies the SOL
reference. Upstream failures leave the check unverified.
