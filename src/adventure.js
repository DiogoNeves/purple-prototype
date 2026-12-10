import * as THREE from 'three';

import { size, start, gate, gems, clearingTrees, riverTrees, pathToGate } from './island';

const trail = [[1, 7], [2, 7], [3, 7], [3, 6], [3, 5], [3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [6, 2], [6, 1], [7, 1]];
const isAt = ([x, z], [column, row]) => x === column && z === row;

export function playAdventure(container, renderer, input, decisions, setMessage, level, advance) {
  const biome = decisions[`exit-${level - 1}`];
  const frost = biome === 1;
  const ruins = biome === 2;
  const river = level === 1 ? decisions['adventure-map'] === 1 : frost;
  const orient = ([x, z]) => [level % 2 === 0 ? 8 - x : x, level % 3 === 0 ? 8 - z : z];
  const spawn = orient(start);
  const customGate = decisions[`exit-${level - 1}-gate`];
  const pathTiles = (customGate ? pathToGate(biome, customGate) : trail).map(orient);
  const onBridge = row => row === 4 || (row === (level % 3 === 0 ? 3 : 5) && decisions['adventure-bridge'] !== 1);
  const sprint = decisions['adventure-movement'] === 1;
  const quest = level === 1 ? decisions['adventure-goal'] : decisions[`quest-${level}`];
  const collecting = quest === 1;
  const orderedGems = decisions[`gem-order-${level}`] === 1;
  const showTrail = decisions['adventure-trail'] !== 1;
  const trunkOnly = decisions['adventure-collision'] === 1;
  const landscaped = level > 1 || decisions['adventure-map'] !== undefined;
  const trees = landscaped ? (river ? riverTrees : clearingTrees).map(orient) : [];
  const obstacles = new Set(trees.map(([x, z]) => z * size + x));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(frost ? '#bbcfd8' : ruins ? '#e6c6aa' : '#cec4e4');
  const camera = new THREE.OrthographicCamera(-8, 8, 6, -6, 0.1, 60);
  camera.position.set(15, 14, 15);
  camera.lookAt(4, 0, 4);

  const sunlight = new THREE.DirectionalLight('#fff1d2', 2.1);
  sunlight.position.set(-3, 9, 5);
  scene.add(new THREE.HemisphereLight('#d3d9ff', '#715574', 2), sunlight);

  function box(parent, color, x, y, z, width, height, depth) {
    const object = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshLambertMaterial({ color }));
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      const water = river && x === 4;
      const path = landscaped && showTrail && pathTiles.some(tile => isAt(tile, [x, z]));
      const shade = (x + z * 3) % 4;
      const grass = frost ? ['#c5dcde','#dae8df','#a6c5cc','#bfd3cf'][shade] : ruins ? ['#ba9862','#c9aa76','#bc966b','#d6b77f'][shade] : ['#567b57', '#5e865b', '#66895d', '#60845a'][shade];
      box(scene, water ? '#527a9d' : '#554461', x, -0.35, z, 1, 0.6, 1);
      if (!water) box(scene, path ? '#a28768' : grass, x, -0.06, z, 1, 0.12, 1);
      if (water && onBridge(z)) {
        for (let plank = 0; plank < 5; plank++) {
          box(scene, plank % 2 ? '#93684f' : '#b08157', x - 0.4 + 0.2 * plank, -0.01, z, 0.19, 0.14, 0.94);
        }
      }
      if (!water && !path && shade === 1) {
        box(scene, '#e4ce90', x - 0.23, 0.035, z + 0.11, 0.09, 0.07, 0.09);
      }
    }
  }

  for (const [x, z] of trees) {
    if (ruins) {
      box(scene, '#9c7858', x, 0.45, z, 0.45, 0.9, 0.45);
      box(scene, '#d9b783', x, 0.91, z, 0.62, 0.12, 0.62);
      continue;
    }
    box(scene, '#765065', x, 0.32, z, 0.19, 0.64, 0.19);
    box(scene, '#355a53', x, 0.77, z, 0.73, 0.57, 0.69);
    box(scene, frost ? '#dce9dd' : '#527958', x - 0.08, 1.13, z, 0.47, 0.28, 0.51);
  }

  const [gateX, gateZ] = orient(customGate ?? gate);
  for (const offset of quest === undefined ? [] : [-0.38, 0.38]) box(scene, '#65547c', gateX + offset, 0.48, gateZ, 0.2, 0.96, 0.23);
  const gateLight = box(scene, collecting ? '#a86a79' : '#f1c96b', gateX, 0.94, gateZ, 0.96, 0.18, 0.25);
  gateLight.visible = quest !== undefined;
  const pickups = collecting ? gems.map(orient).map(([x, z]) => box(scene, '#ffd466', x, 0.34, z, 0.24, 0.24, 0.24)) : [];

  const player = new THREE.Group();
  scene.add(player);
  box(player, '#392d53', 0, 0.06, 0, 0.28, 0.12, 0.23);
  box(player, '#995d93', 0, 0.23, 0, 0.34, 0.26, 0.28);
  box(player, '#e8a785', 0, 0.43, 0, 0.23, 0.19, 0.22);
  box(player, '#51396b', 0, 0.56, 0, 0.34, 0.12, 0.31);

  const wisp = decisions[`hazard-${level}`] === 1 ? box(scene, '#f885b3', 4, 0.4, 4, 0.38, 0.38, 0.38) : null;
  let [x, z] = spawn;
  let previousTime;
  let finished = false;
  let inGate = false;
  let frame;
  function canWalk(nextX, nextZ) {
    const column = Math.round(nextX);
    const row = Math.round(nextZ);
    const hitsTree = obstacles.has(row * size + column) &&
      (!trunkOnly || Math.hypot(nextX - column, nextZ - row) < 0.26);
    return column >= 0 && column < size && row >= 0 && row < size &&
      !hitsTree && (!river || column !== 4 || onBridge(row));
  }

  function animate(time) {
    const dt = Math.min((time - (previousTime ?? time)) / 1000, 0.032);
    previousTime = time;
    const controls = input.current;
    const horizontal = Number(controls.has('right')) - Number(controls.has('left'));
    const vertical = Number(controls.has('down')) - Number(controls.has('up'));
    if (!finished) {
      const step = (sprint && controls.has('sprint') ? 4.2 : 2.75) * dt / (horizontal && vertical ? 2 : Math.SQRT2);
      const nextX = x + (horizontal + vertical) * step;
      const nextZ = z + (vertical - horizontal) * step;
      if (canWalk(nextX, z)) x = nextX;
      if (canWalk(x, nextZ)) z = nextZ;
      if (wisp) {
        wisp.position.x = 4 + Math.sin(time / 850) * 2;
        wisp.rotation.y = time / 550;
        if (Math.hypot(x - wisp.position.x, z - 4) < 0.35) {
          [x, z] = spawn;
          setMessage('The wisp sent you back to the entrance.');
        }
      }
      const nextGem = pickups.find(gem => gem.visible);
      for (const pickup of pickups) {
        const awake = !orderedGems || pickup === nextGem;
        if (orderedGems) {
          pickup.material.color.set(awake ? '#ffdd64' : '#6e7190');
          pickup.scale.setScalar(awake ? 1.25 + .17 * Math.sin(time / 190) : .8);
        }
        if (awake && pickup.visible && Math.hypot(x - pickup.position.x, z - pickup.position.z) < 0.48) {
          pickup.visible = false;
          const count = pickups.filter(gem => !gem.visible).length;
          setMessage(count === pickups.length ? 'All gems found. The gate is open!' : `${count} / ${pickups.length} gems`);
        }
        pickup.rotation.set(0.4, time / 900, 0.28);
      }
      const unlocked = pickups.every(pickup => !pickup.visible);
      if (unlocked) gateLight.material.color.set('#f1c96b');
      const atGate = quest !== undefined && Math.hypot(x - gateX, z - gateZ) < 0.52;
      if (atGate && unlocked) {
        finished = true;
        if (decisions[`exit-${level}`] > 0) advance();
        else if (decisions[`exit-${level}`] === undefined) setMessage('Gate reached. Decide what lies beyond it.');
        else setMessage(level > 1 ? 'Adventure complete!' : 'You reached the gate!');
      } else if (atGate && !inGate) {
        setMessage('Find the remaining gems to open the gate.');
      }
      inGate = atGate;
    }
    player.position.set(x, 0, z);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }

  function resize() {
    const aspect = container.clientWidth / container.clientHeight;
    const width = Math.max(7.1, aspect * 5.5);
    camera.left = -width;
    camera.right = width;
    camera.top = width / aspect;
    camera.bottom = -width / aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(320, Math.round(320 / aspect), false);
  }

  const observer = new ResizeObserver(resize);
  renderer.domElement.classList.add('pixel-game');
  observer.observe(container);
  resize();
  frame = requestAnimationFrame(animate);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    scene.traverse(object => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
  };
}
