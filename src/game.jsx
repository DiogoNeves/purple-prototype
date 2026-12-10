import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import * as THREE from 'three';
import { playAdventure } from './adventure';

const routes = [
  [[-4, -1.2, 3], [-1.5, -0.6, 1.5], [0.7, 0, 1.45], [3.15, 0.65, 2]],
  [[-4, -1.2, 3], [-0.8, -0.75, 1.65], [2.95, -0.15, 2.15]],
  [[-4, -1.2, 3], [-1.8, -0.4, 1.2], [0.1, 0.45, 1.15], [2.4, 1.35, 1.6]],
];
const platformerKeys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ' ': 'jump', Shift: 'dash' };
const adventureKeys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Shift: 'sprint' };
const heldActions = new Set(['left', 'right', 'up', 'down', 'sprint']);

export default function Game({ decisions, initialLevel }) {
  const surface = useRef(null);
  const input = useRef(new Set());
  const [message, setMessage] = useState('');
  const [restart, setRestart] = useState(0);
  const [keyboardActive, setKeyboardActive] = useState(false);
  const [level, setLevel] = useState(initialLevel);
  const adventure = decisions['game-type'] === 1;
  const canSprint = decisions['adventure-movement'] === 1;
  const canDash = decisions.mechanic === 1;
  const exploration = decisions.mechanic === 2;
  const canDoubleJump = decisions.mechanic === 3;
  const useCheckpoint = decisions['fall-recovery'] === 1;
  const starsMode = decisions.progression === 1 || exploration;
  const layout = routes[decisions.level ?? 0];

  useEffect(() => {
    const container = surface.current;
    let renderer;
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', { alpha: false, antialias: !adventure });
      if (!context) throw new Error('WebGL 2 unavailable');
      renderer = new THREE.WebGLRenderer({ canvas, context });
    } catch {
      const frame = requestAnimationFrame(() => setMessage('This browser could not start the Three.js preview. WebGL 2 is required.'));
      return () => cancelAnimationFrame(frame);
    }

    renderer.domElement.setAttribute('aria-label', 'Little Worlds game');
    container.append(renderer.domElement);
    if (adventure) {
      const stop = playAdventure(container, renderer, input, decisions, setMessage, level, () => {
        input.current.clear();
        setMessage('');
        setLevel(previous => previous + 1);
      });
      return () => {
        stop();
        renderer.domElement.remove();
        renderer.dispose();
        renderer.forceContextLoss();
        input.current.clear();
      };
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d2c2ee');
    const camera = new THREE.OrthographicCamera(-6, 6, 3.2, -3.2, 0.1, 100);
    camera.position.set(0, 3.25, 11);
    camera.lookAt(0, 0.3, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    function box(size, color, position) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color }));
      mesh.position.set(...position);
      scene.add(mesh);
      return mesh;
    }

    const player = box([0.38, 0.52, 0.38], '#4b2779', [-4, -0.9, 0]);
    box([15, 0.15, 4], '#a793d0', [0, -2, -1.8]);
    box([1, 1, 0.25], '#ffe9a7', [3.9, 2.5, -4]);
    for (const [x, y, width] of layout) {
      box([width, 0.34, 1.35], '#66548d', [x, y - 0.17, 0]);
      box([width, 0.09, 1.39], '#82a990', [x, y - 0.045, 0]);
    }

    const [goalX, goalY] = layout.at(-1);
    box([0.12, 0.89, 0.12], '#61478e', [goalX + 0.2, goalY + 0.45, 0]);
    const beacon = box([0.38, 0.32, 0.12], '#fff2a9', [goalX + 0.39, goalY + 0.77, 0]);
    const stars = starsMode ? layout.slice(-3).map(([x, y]) => box([0.22, 0.22, 0.22], '#ffe27e', [x - 0.28, y + 0.48, 0])) : [];
    stars.forEach(star => { star.rotation.z = Math.PI / 4; });

    let x = -4.35;
    let y = layout[0][1];
    let spawnX = x;
    let spawnY = y;
    let dy = 0;
    let grounded = true;
    let finished = false;
    let dashAvailable = true;
    let airJumpAvailable = canDoubleJump;
    let previousTime = 0;
    let frame;

    function animate(time) {
      const dt = Math.min((time - previousTime) / 1000, 0.032);
      previousTime = time;
      const controls = input.current;
      const move = Number(controls.has('right')) - Number(controls.has('left'));
      if (!finished) {
        x += move * 4.8 * dt;
        if (controls.delete('jump') && (grounded || airJumpAvailable)) {
          dy = 6.6;
          if (!grounded) airJumpAvailable = false;
          grounded = false;
        }
        if (controls.delete('dash') && canDash && dashAvailable && move) {
          x += move * 0.9;
          dashAvailable = false;
        }
        const previousY = y;
        dy -= 12 * dt;
        y += dy * dt;
        grounded = false;
        for (const [platformX, top, width] of layout) {
          if (dy <= 0 && previousY >= top && y <= top && Math.abs(x - platformX) < width / 2 + 0.12) {
            y = top;
            dy = 0;
            grounded = true;
            dashAvailable = true;
            airJumpAvailable = canDoubleJump;
            if (useCheckpoint && top !== layout[0][1]) {
              spawnX = platformX;
              spawnY = top;
            }
            break;
          }
        }
        if (y < -3.4 || Math.abs(x) > 6.5) {
          x = spawnX;
          y = spawnY;
          dy = 0;
          grounded = true;
          dashAvailable = true;
          airJumpAvailable = canDoubleJump;
        }
        for (const star of stars) {
          if (star.visible && Math.abs(x - star.position.x) < 0.34 && Math.abs(y + 0.26 - star.position.y) < 0.45) {
            star.visible = false;
            setMessage(`${stars.filter(object => !object.visible).length} / ${stars.length} stars`);
          }
        }
        if (Math.abs(x - goalX - 0.38) < 0.38 && y >= goalY - 0.05 && y < goalY + 0.9 && stars.every(star => !star.visible)) {
          finished = true;
          setMessage('You reached the beacon!');
        }
      }
      player.position.set(x, y + 0.26, 0);
      beacon.rotation.y = time * 0.0015;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    }

    function resize() {
      const width = container.clientWidth;
      const height = container.clientHeight;
      const horizontal = Math.max(5.3, width / height * 2.8);
      const vertical = horizontal * height / width;
      camera.left = -horizontal;
      camera.right = horizontal;
      camera.top = vertical;
      camera.bottom = -vertical;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    frame = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      renderer.domElement.remove();
      scene.traverse(object => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      input.current.clear();
    };
  }, [level, adventure, canDash, canDoubleJump, decisions, layout, restart, starsMode, useCheckpoint]);

  function keyboard(event, down) {
    const action = (adventure ? adventureKeys : platformerKeys)[event.key];
    if (!action || event.target !== surface.current) return;
    if (!down && heldActions.has(action)) input.current.delete(action);
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (down && !event.repeat) input.current.add(action);
  }

  function touchButton(label, action, Icon) {
    const release = () => {
      if (heldActions.has(action)) input.current.delete(action);
    };
    return <button key={action} className="secondary" aria-label={label} data-action={action} onPointerDown={event => {
      event.currentTarget.setPointerCapture(event.pointerId);
      input.current.add(action);
    }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onClick={event => {
        if (event.detail !== 0) return;
        input.current.add(action);
        setTimeout(release, 120);
      }}>{Icon ? <Icon aria-hidden="true" /> : label}</button>;
  }

  const quest = level === 1 ? decisions['adventure-goal'] : decisions[`quest-${level}`];
  const journey = decisions['exit-1'] > 0;
  return <div className={decisions.art === 1 ? 'game pocket' : 'game'}>
    {journey && <p className="level-title" role="status">Level {level} · {level === 1 ? 'Home island' : decisions[`exit-${level - 1}-name`]}</p>}
    <div className={`game-surface${keyboardActive ? ' keyboard-active' : ''}`} ref={surface} tabIndex={0}
      role="group" aria-label="Game preview. Focus to use keyboard controls. Press Escape to return to decisions."
      onClick={() => surface.current.focus()} onFocus={() => setKeyboardActive(true)}
      onKeyDown={event => keyboard(event, true)} onKeyUp={event => keyboard(event, false)} onBlur={() => {
        input.current.clear();
        setKeyboardActive(false);
      }} />
    <div className="game-keyboard">
      <button className="quiet" onClick={() => surface.current.focus()}>Play with keyboard</button>
      <span role="status">{keyboardActive ? 'Keyboard in game · Esc for decisions' : ''}</span>
    </div>
    {adventure
      ? <p className="controls-hint">Arrow keys to walk{canSprint && ', hold Shift to sprint'}. {quest === undefined ? 'Explore the terrain.' : quest === 1 ? 'Find three gems to open the gate.' : decisions['adventure-trail'] === 1 ? 'Find the gate.' : 'Follow the trail to the gate.'}</p>
      : <p className="controls-hint">Arrow keys to move, Space to jump{canDash && ', Shift to dash'}.{canDoubleJump && ' Jump again in mid-air.'}{starsMode && ' Collect the stars.'}</p>}
    <div className="game-controls">
      {adventure ? <div className="direction-pad" role="group" aria-label="Walk">
        {touchButton('Up', 'up', ArrowUp)}
        {touchButton('Left', 'left', ArrowLeft)}
        {touchButton('Down', 'down', ArrowDown)}
        {touchButton('Right', 'right', ArrowRight)}
      </div> : <>{touchButton('Left', 'left')}{touchButton('Right', 'right')}</>}
      {adventure
        ? canSprint && touchButton('Sprint', 'sprint')
        : <>{touchButton('Jump', 'jump')}{canDash && touchButton('Dash', 'dash')}</>}
      <button className="secondary" onClick={() => {
        input.current.clear();
        setMessage('');
        setLevel(1);
        setRestart(value => value + 1);
      }}>Restart</button>
    </div>
    {message && <p role="status">{message}</p>}
  </div>;
}
