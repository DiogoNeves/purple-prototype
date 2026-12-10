import * as THREE from 'three';

const size = 9;
const start = [1, 7];
const gate = [7, 1];
const gems = [[2, 7], [3, 2], [6, 5]];
const clearingTrees = [[1, 1], [1, 2], [2, 1], [2, 4], [5, 6], [6, 7], [7, 7], [7, 3]];
const riverTrees = [[1, 1], [2, 1], [2, 4], [6, 7], [7, 7], [7, 3]];
const trail = [[1, 7], [2, 7], [3, 7], [3, 6], [3, 5], [3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [6, 2], [6, 1], [7, 1]];
const isAt = ([x, z], [column, row]) => x === column && z === row;

export function playAdventure(container, renderer, input, decisions, setMessage) {
  const river = decisions['adventure-map'] === 1;
  const onBridge = row => row === 4 || (row === 5 && decisions['adventure-bridge'] !== 1);
  const sprint = decisions['adventure-movement'] === 1;
  const collecting = decisions['adventure-goal'] === 1;
  const showTrail = decisions['adventure-trail'] !== 1;
  const trunkOnly = decisions['adventure-collision'] === 1;
  const trees = river ? riverTrees : clearingTrees;
  const obstacles = new Set(trees.map(([x, z]) => z * size + x));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#cec4e4');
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
      const path = showTrail && trail.some(tile => isAt(tile, [x, z]));
      const shade = (x + z * 3) % 4;
      const grass = ['#567b57', '#5e865b', '#66895d', '#60845a'][shade];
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
    box(scene, '#765065', x, 0.32, z, 0.19, 0.64, 0.19);
    box(scene, '#355a53', x, 0.77, z, 0.73, 0.57, 0.69);
    box(scene, '#527958', x - 0.08, 1.13, z, 0.47, 0.28, 0.51);
  }

  const [gateX, gateZ] = gate;
  for (const offset of [-0.38, 0.38]) box(scene, '#65547c', gateX + offset, 0.48, gateZ, 0.2, 0.96, 0.23);
  const gateLight = box(scene, collecting ? '#a86a79' : '#f1c96b', gateX, 0.94, gateZ, 0.96, 0.18, 0.25);
  const pickups = collecting ? gems.map(([x, z]) => box(scene, '#ffd466', x, 0.34, z, 0.24, 0.24, 0.24)) : [];

  const player = new THREE.Group();
  scene.add(player);
  box(player, '#392d53', 0, 0.06, 0, 0.28, 0.12, 0.23);
  box(player, '#995d93', 0, 0.23, 0, 0.34, 0.26, 0.28);
  box(player, '#e8a785', 0, 0.43, 0, 0.23, 0.19, 0.22);
  box(player, '#51396b', 0, 0.56, 0, 0.34, 0.12, 0.31);

  let [x, z] = start;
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
      for (const pickup of pickups) {
        if (pickup.visible && Math.hypot(x - pickup.position.x, z - pickup.position.z) < 0.48) {
          pickup.visible = false;
          const count = pickups.filter(gem => !gem.visible).length;
          setMessage(count === pickups.length ? 'All gems found. The gate is open!' : `${count} / ${pickups.length} gems`);
        }
        pickup.rotation.set(0.4, time / 900, 0.28);
      }
      const unlocked = pickups.every(pickup => !pickup.visible);
      if (unlocked) gateLight.material.color.set('#f1c96b');
      const atGate = Math.hypot(x - gateX, z - gateZ) < 0.52;
      if (atGate && unlocked) {
        finished = true;
        setMessage('You reached the gate!');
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
