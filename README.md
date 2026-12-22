# Hirmay Sandesara, research site (redesign)

The site on `main` with its paper, Georgia headings, highlighter and drawings kept, and the research moved to the front.
Same tools as before (vinext and React, static export).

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
| `app/lattice-hop.tsx` | The 19-site lattice and its chain |
| `app/past-work/` | A quantum approach for optimal control |
| `app/thermal-data.ts`, `app/past-work/basis-data.ts` | Written and checked by `node tools/build-data.mjs`. It reads saved runs from a folder that is not in this repository, so the results are checked in |

In the figures, gold always marks odd parity, blue is the operator MPS and red is the code of Rudolph et al. (our runs of MajoranaPropagation.jl, with their gates and thresholds).

## Publish

`.github/workflows/deploy.yml` builds and uploads `dist/client` when `main` is pushed. This redesign sits on the branch `redesign`, which does not deploy; merging it into `main` publishes it.
