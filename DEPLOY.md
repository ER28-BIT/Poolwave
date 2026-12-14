# Deploy Poolwave by MeasureTwice

Poolwave uses a Cloudflare Worker with static assets. Wrangler uploads dist/ and serves those files without a custom JavaScript Worker entry point.

## Connect the existing Worker

Open the existing poolwave Worker, then Settings > Builds > Connect to Git. Choose ER28-BIT/Poolwave. If the repository is missing, authorize the Cloudflare GitHub App for that repository. Its repository ID is 1496578750.

Use these settings.

| Setting | Value |
| --- | --- |
| Production branch | main |
| Root directory | Repository root (leave blank if shown as optional) |
| Build command | npm ci && npm run build |
| Deploy command | npm run deploy |
| Preview/non-production command, if requested | npx wrangler versions upload |
| Environment secrets | None required for the public market-data feed |

Save the build configuration and trigger a production build. A successful build without a successful deployment will leave the old Hello world response running. Confirm the deployed commit and deployment status.

The Worker's name must remain poolwave. The existing domain binding for poolwave.measuretwice.xyz should point to this Worker. Avoid creating a separate Pages project or applying DNS records for the earlier hosted demo to this Worker.

## Local validation and direct deployment

Use Node 22.16 or newer.

    npm ci
    npm run build
    npm run deploy:check

The check packages the static assets without publishing. To publish from an authenticated Cloudflare terminal, run npm run deploy. Use a production deployment, rather than only uploading a version.

## Verify production

Open https://poolwave.measuretwice.xyz and confirm the Poolwave title and MeasureTwice byline. Verify app.js, style.css, encoder.js and data/SOL.json load successfully. A missing path should return HTTP 404. Check token switching, PNG and MP4 generation and a shared pool link. PWA installation depends on browser support.

The interface can display timestamped saved responses while live requests recover. That state does not indicate a deployment failure.
