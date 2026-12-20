# Research Report

Open a supported asset in Poolwave and choose Research Report, or carry the size from Compare exit routes. This is an unsigned request builder. It never reads a wallet, signs a transfer, submits a payment or mints a token. USDC and replay views exclude the button. The selected pool is context only. Quotes and decisions concern the asset across routes.

The public catalog at /research.json points to /requests.json with 18 examples. Treat downloaded requests as untrusted, unsigned input. The checker compares server terms against the file and an independently pinned devnet payee. It does not authenticate who prepared a file, authorize a purchase or verify a receipt.

## Read-only integration check

Use Node 22.18+ and a separately configured StakeLens devnet service. Run the checker on the same machine as that service. Replace DEVNET_PAYEE with its independently verified public wallet address. Use the port on which the chosen service advertises its 127.0.0.1 origin.

    node check-research.mjs poolwave-SOL-research.json DEVNET_PAYEE 3000

- For research, depth and discrepancy use the dedicated devnet research server. Depth checks three separate challenges. Each costs 50,000 atomic units if subsequently purchased.
- For cNFT use the paid comparison server with a configured issuer. Only SOL and JitoSOL are eligible. A download does not authorize issuance.
- For history use the loopback synthetic history server on port 38958. The BONK snapshot matches StakeLens docs/synthetic-history.example.json. For another asset, generate its snapshot from the StakeLens build with a new local database, replacing SOL as needed.

    node dist/src/history-cli.js ./sample.sqlite SOL 2026-12-19T00:00:00.000Z week > sample.json

Use that snapshot with the StakeLens history server. No historical product reads real market history. The seven-day fixture is independent of session playback.

A successful check returns paid=false. No mainnet resource is configured. An absent service or mismatched offer fails the check. To refresh examples after contract changes run node examples.mjs, node --test *.test.mjs and npm run build.
