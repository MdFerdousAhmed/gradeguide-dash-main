Deploying to Vercel (static site)

This project can be deployed as a static Vite build to Vercel. The repository includes a `vercel.json` that configures Vercel to run `npm run build` and serve the `dist` folder.

1) Recommended config
- Framework Preset: Other
- Build Command: `npm run build`
- Output Directory: `dist`

2) Quick steps (GitHub → Vercel)
- Push your branch to GitHub.
- In Vercel, click "New Project" → Import from GitHub and choose this repo.
- Review the project settings and ensure the Build Command and Output Directory match above.
- Click Deploy.

3) If you need SSR / server capabilities
This repo uses TanStack Start and Nitro for SSR in some configurations. The `vercel.json` here configures a static deployment (Vite client build). If you want full SSR on Vercel (serverless functions), you'll need to:

- Confirm the SSR build output (Nitro) is configured for the `vercel` preset.
- Replace the `vercel.json` builds to invoke the SSR builder or add a serverless function that proxies requests to the built server bundle.

If you want SSR deployment, reply and I'll prepare a Vercel SSR config (vercel.json + build script) and test steps.

4) Environment variables
- If your app needs secrets (API keys), add them in the Vercel project Settings → Environment Variables. Typical env vars may include API keys or analytic IDs.

5) Local test
- Build locally and verify output:
```bash
npm install
npm run build
npx serve dist   # or use a simple static server
```

Notes
- The project uses a custom Vite configuration from `@lovable.dev/vite-tanstack-config`. If you run into build differences on Vercel, check the Vite logs in the Vercel deployment and adjust the build command or Node version in Vercel settings.
