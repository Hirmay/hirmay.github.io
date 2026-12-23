# Hirmay Sandesara, research site

Built with vinext and React, exported as static files.

## Open it

    npm run build
    npm run preview

and open http://localhost:4181. The site uses addresses such as `/past-work`, so it needs a server; double-clicking the file is not enough.

## What is where

| File | Content |
| --- | --- |
| `app/page.tsx` | Home: main result, how it works, papers, past work, about |
| `app/thermal-explorer.tsx` | Measured runs, method against method |
| `app/size-figure.tsx` | Memory and error on 37 to 1027 sites |
| `app/block-mps.tsx`, `app/mps-reader.ts` | A thermal state stored in charge blocks, read in the browser |
| `public/thermal-mps.bin`, `app/mps-data.ts` | That state. Written and checked by `python3 tools/build-mps.py <MPO-Compressed-MP folder>`; `node tools/check-mps.mjs` tests the reader against it |
| `app/scroll.ts`, `app/scroll-chain.tsx`, `app/play-on-view.tsx` | Everything that follows the scroll position |
| `app/past-work/` | A quantum approach for optimal control |
| `app/thermal-data.ts`, `app/past-work/basis-data.ts` | Written and checked by `node tools/build-data.mjs`. It reads saved runs from a folder that is not in this repository, so the results are checked in |

The HTML always holds the finished figures, so nothing is missing without JavaScript, in print or with reduced motion.

In the figures, gold always marks odd parity, blue is the operator MPS and red is the code of Rudolph et al. (our runs of MajoranaPropagation.jl, with their gates and thresholds).

## Publish

`.github/workflows/deploy.yml` builds and uploads `dist/client` when `main` is pushed. Other branches do not deploy.
