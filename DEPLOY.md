# Deploy Poolwave by MeasureTwice

## Existing deployment

The public application is https://poolwave-solana.afootdune11.chatgpt.site. The requested custom hostname poolwave.measuretwice.xyz is pending domain validation. The DNS request is supplied separately.

## Optional Cloudflare Pages deployment

Connect this repository to Cloudflare Pages. Use main as the production branch, npm ci && npm run build as the build command, and dist as the output directory. No API key or environment secret is required. The included wrangler.jsonc supports a direct upload with npx wrangler pages deploy dist --project-name poolwave after authorized Cloudflare login and project setup.

A new Pages deployment needs its own custom-domain binding and DNS target. Do not use the existing deployment's DNS values for a Pages project. Keep the existing public URL until the chosen replacement is live and verified.

## Validation

Verify live and saved pool states, all five token selections, pool links, PNG generation, eight-second MP4 generation and a prefilled X draft. Installation is browser-dependent. Live API fetches and initial encoder download need connectivity.
