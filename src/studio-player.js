// Game source runs only in a worker inside an opaque sandbox. The host owns
// the frame clock and terminates a worker that stops returning frames.
function workerHost(create) {
  let render;
  self.onmessage = ({ data }) => {
    if (data.canvas) {
      const canvas = data.canvas;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      const keys = new Set(), pressed = new Set();
      const pointer = { x: 0, y: 0, down: false, clicked: false };
      const tick = create(canvas, ctx, W, H, keys, pressed, pointer);
      render = input => {
        keys.clear();
        pressed.clear();
        for (const key of input.keys) keys.add(key);
        for (const key of input.pressed) pressed.add(key);
        Object.assign(pointer, input.pointer);
        ctx.save();
        tick(input.dt);
        ctx.restore();
        self.postMessage('paint');
      };
    } else render(data);
  };
}

function stage(source) {
  const canvas = document.querySelector('canvas');
  const keys = new Set(), pressed = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };
  let worker, timer, last, failed = false;
  function notify(state) {
    if (parent !== window) parent.postMessage(state, '*');
  }
  function fail() {
    failed = true;
    worker?.terminate();
    clearTimeout(timer);
    document.querySelector('output').textContent = 'This version could not run.';
    notify('failed');
  }
  function draw(now) {
    if (failed) return;
    worker.postMessage({ dt: last ? Math.min((now - last) / 1000, .05) : .016,
      keys: [...keys], pressed: [...pressed], pointer });
    last = now;
    pressed.clear();
    pointer.clicked = false;
    timer = setTimeout(fail, 5000);
  }
  try {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onerror = event => { event.preventDefault(); fail(); };
    worker.onmessage = event => {
      if (event.data !== 'paint') return;
      clearTimeout(timer);
      if (!canvas.dataset.ready) {
        canvas.dataset.ready = 'true';
        notify('ready');
      }
      requestAnimationFrame(draw);
    };
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: surface }, [surface]);
    draw(performance.now());
  } catch { fail(); }
  window.onkeydown = event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.code === 'Tab') return;
    event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  };
  window.onkeyup = event => keys.delete(event.code);
  window.onblur = () => { keys.clear(); pressed.clear(); pointer.down = false; };
  function move(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left) * 960 / bounds.width;
    pointer.y = (event.clientY - bounds.top) * 600 / bounds.height;
  }
  canvas.onpointermove = move;
  canvas.onpointerdown = event => {
    canvas.focus();
    canvas.setPointerCapture(event.pointerId);
    pointer.down = pointer.clicked = true;
    move(event);
  };
  canvas.onpointerup = canvas.onpointercancel = () => { pointer.down = false; };
}

export function playerDocument(modules) {
  const code = modules.map(item => item.code).join('\n;\n');
  const worker = `"use strict";(${workerHost.toString()})(function(canvas,ctx,W,H,keys,pressed,pointer){
${code}
;return frame;
});`;
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<style>body{margin:0;background:#181626;display:grid;place-items:center;height:100dvh}canvas{width:min(100vw,160dvh);aspect-ratio:8/5;outline:none;touch-action:none}output{position:absolute;color:white;font:16px system-ui;pointer-events:none}</style>
<canvas tabindex="0" width="960" height="600"></canvas><output></output>
<script>(${stage.toString()})(${JSON.stringify(worker).replaceAll('<','\\u003c')})</script>`;
  return html;
}
