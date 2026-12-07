# Preview and capture

## Codex Cloud

Select the GitHub repo when creating a [Codex Cloud environment](https://learn.chatgpt.com/docs/environments/cloud-environments). Use Node 24 and run the following setup before publishing the environment.

```sh
npm ci
npx playwright install --with-deps chromium
npm run build
```

In a task, run `npm run dev`. Add port **4173** under **HTTP Previews** and open its private link. Use the same environment in Codex on desktop, web or mobile. A custom forwarded hostname that returns a Vite host error can be added narrowly with `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS`.

Ask for a capture of the interaction you want to inspect. For the starting flow, run:

```sh
npm run capture
```

The command starts a temporary Vite server on 4173 and saves screenshots, a WebM and a sample Notebook export in `captures/`. If the dev server is already running, use `PREVIEW_URL=http://localhost:4173 npm run capture`. Locally install Chromium with `npx playwright install chromium` if necessary. The recordings are silent. Share the capture as an artifact rather than adding every iteration to Git.

## GitHub Pages

When publishing the repository, select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. The Pages workflow builds and publishes `dist/` on pushes to `main`. The deployment job reports the live URL. Use this link for a stable phone and desktop demo.

The static build can also be deployed to another host by serving `dist/`.
