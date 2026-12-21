# Poolwave TX / USTX research

Open /?token=TX&view=simulate and expand Depth history & research. Export JSON with a manual size. A balance lookup disables exports and omits size from links until reset or a preset is chosen.

From the Poolwave browser console, run once for a read-only JSON-ready object

    const {evaluateTX} = await import('/tx-research.mjs')
    await evaluateTX('sell', '1000')

From a source checkout with Node 22+, run

    node --input-type=module -e "import {evaluateTX} from './dist/tx-research.mjs'; console.log(JSON.stringify(await evaluateTX('buy','1000')))"

This reads the first order page for each side directly from rest.mainnet-1.tx.org. No wallet, payment or trade. Do not poll or redistribute without confirming provider terms.

poolwave.tx.v1 uses TX for requested size, integer strings in millionths of TX for fill, remainder, depth, history depth and delta, USTX per TX for average and USTX for total. Total covers filled quantity only. Fetch times are client timestamps. Block alignment is unknown. Results exclude fees and restrictions.

Depth sums visible quantities within 1% of the best price on the selected side. Incomplete or empty depth is unavailable. Local browser history samples complete sides at most once per 15 minutes while viewing the map. Samples expire on the next capture after 31 days. Each comparison uses the closest sample within 15 minutes of its target. Missing comparisons remain null. Standalone calls have no browser history.
