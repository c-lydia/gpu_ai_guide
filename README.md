# GPU and AI guide

An interactive React guide to GPUs and AI training. The [guide component](src/GPUGuide.jsx) contains the sections and Recharts visualizations. [main.jsx](src/main.jsx) mounts it in the browser.

## Run locally

Use Node.js 22 with npm. In the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production bundle, run `npm run build` followed by `npm run preview`. Vite writes the generated site to `dist/`. Commit dependency changes with `package-lock.json` and recreate `node_modules/` with `npm ci`.
