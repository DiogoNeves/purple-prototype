export const routes = [
  [[-4, -1.2, 3], [-1.5, -0.6, 1.5], [0.7, 0, 1.45], [3.15, 0.65, 2]],
  [[-4, -1.2, 3], [-0.8, -0.75, 1.65], [2.95, -0.15, 2.15]],
  [[-4, -1.2, 3], [-1.8, -0.4, 1.2], [0.1, 0.45, 1.15], [2.4, 1.35, 1.6]],
];

export const runSpeed = 4.8;
export const jumpSpeed = 6.6;
export const dashLength = 0.9;

export function stepJump(route, x, previousY, velocity, dt) {
  velocity -= 12 * dt;
  const y = previousY + velocity * dt;
  const platform = route.find(([centre, top, width]) =>
    velocity <= 0 && previousY >= top && y <= top && Math.abs(x - centre) < width / 2 + 0.12);
  return platform ? { y: platform[1], velocity: 0, platform } : { y, velocity };
}
