# Poolwave

An interactive 3D map of liquidity across Solana trading pools. Compare where liquidity sits with where swaps are happening. A large, quiet pool and a small, active one look different even when they trade the same pair.

## Run in a minute
Download Poolwave.html for the standalone version or unzip Poolwave-entry.zip for the full source tree. Run the following commands inside the extracted folder.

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

## Development

Run `npm ci` then `npm run build` to rebuild dist/app.js from app.js and scene.js with esbuild and Three.js. The CSS, HTML, mint list, fonts, textures, notices and saved data live in dist. WebGL 2 renders the spheres where available. A canvas fallback uses the same materials. Reduced-motion preferences are respected.

## How Solana is used

Poolwave identifies each asset by its Solana mint and each market by its on-chain pool address. Green particles spiral inward for buys and pink particles outward for sells of the base token. Particle count scales logarithmically, with rounded buy and sell proportions. Select a sphere for exact aggregate counts.

## Demo

[Open Poolwave](https://poolwave-solana.afootdune11.chatgpt.site) · Recorded examples from the bundled market snapshots

![SOL pool activity](SOL.gif)
![JitoSOL pool activity](JitoSOL.gif)

## Roadmap

Optional Solana compressed NFT attestations could record a snapshot digest, pool address, data source and observation time. This is future work. The current app only exports images and links.
