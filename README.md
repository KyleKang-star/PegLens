# PegLens

Can a quote near $1 support a claim that hyUSD has recovered? PegLens compares the Solana pools behind that claim with a 24-hour price series. The intended reader is a community moderator, risk analyst or reporter checking a depeg story.

## Run the demo

Open index.html in a browser. No installation, wallet or network access is required for the saved snapshot. Alternatively, run `python3 -m http.server 8000 --bind 127.0.0.1` here and visit http://127.0.0.1:8000. For static hosting, serve index.html, app.js and snapshot.js together.

1. Inspect the chart by moving the pointer or focusing it and using the arrow keys.
2. Choose **Within 1%** and check the volume column. Compare with **Traded**. Follow pool names to verify individual pool identities.
3. Switch to Chinese or save a text brief with the time, sources, pool IDs and measurements.

The saved 2026-12-12 15:20 UTC snapshot contains 288 chart samples and 18 usable pools. Four quoted within 1% of $1. None of those four reported positive hourly dollar volume. The five pools with positive volume had a median quote of $0.7396. Positive volume does not establish that a trade executed at the displayed price.

## Verify the result

Run `node check.mjs` to recompute the sample counts and the median independently of the UI. For the original capture, this also checks the figures against the published results. The calculator works offline.

## Refresh locally

Use Node.js 22 or newer. Run `node refresh.mjs` for public endpoints with rate limits. If you have an Analyst key, copy .env.example to .env locally, fill it in and run `node --env-file=.env refresh.mjs`. Keep .env private and outside all published files. Reload the page after success. An unsuccessful request leaves the saved snapshot intact. On HTTP 429 wait for the rate limit to reset. The example figures and screenshots describe the original capture only.

## How Coingecko API is used

[Data by Coingecko API](https://www.coingecko.com/en/api). The [market chart](https://docs.coingecko.com/reference/coins-id-market-chart) for hylo-usd with vs_currency=usd and days=1 supplies the reference path, latest sample, low and deviation from $1. The saved public-mode capture pairs this with [GeckoTerminal](https://www.geckoterminal.com/) pool data. Analyst mode uses [Coingecko's top pools by token address](https://docs.coingecko.com/reference/top-pools-contract-address) for the same comparison. Endpoints are requested sequentially. The capture timestamp can be later than the latest price sample.

## How Solana is used

The pool query specifies network solana and the [hyUSD mint](https://explorer.solana.com/address/5YMkXAYccHSGnHn9nob9xEvv6Pvka9DZWH7nTbotTu9E). The program matches the mint to the base or quote side and reads the corresponding USD price. It deduplicates pool addresses and discards missing or invalid reserve, volume and price observations. It includes only the first page of top pools. Pool reserves determine display order. Each pool with positive reported one-hour USD volume contributes one observation to the median. Tiny trades count. Multiple pools may share price sources. The ±1% band is an editorial threshold. No claim is made about redemption, solvency or the cause of a price move.

## Screens

![Pools with volume](screens/traded.png)
![Near-peg quotes](screens/near.png)
<img src="screens/mobile.png" width="340" alt="Chinese mobile view">

Built from scratch on 12 December 2026 with AI coding assistance for the Long Tail Analytics, Data & Media track.

## Public demo

[Explore the captured data](https://peglens-solana.satinyflamingo8.chatgpt.site/) · [Watch the 47-second walkthrough](https://peglens-solana.satinyflamingo8.chatgpt.site/PegLens-demo.mp4)
