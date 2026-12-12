export async function downloadGame(recipes) {
  const response = await fetch('./player.json');
  if (!response.ok) throw new Error('Player unavailable');
  const { script, css } = await response.json();
  const data = JSON.stringify(recipes).replaceAll('<', '\\u003c');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Little Worlds</title><style>${css}
    #root { max-width: 960px; margin: auto; padding: 16px; }
    </style><main id="root"></main>
    <script type="application/json" id="decisions">${data}</script>
    <script>${script.replace(/<\/script/gi, '<\\/script')}</script></html>`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  link.download = 'little-worlds.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
