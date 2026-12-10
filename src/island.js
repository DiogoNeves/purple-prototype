export const size = 9;
export const start = [1, 7];
export const gate = [7, 1];
export const gems = [[2, 7], [3, 2], [6, 5]];
export const clearingTrees = [[1, 1], [1, 2], [2, 1], [2, 4], [5, 6], [6, 7], [7, 7], [7, 3]];
export const riverTrees = [[1, 1], [2, 1], [2, 4], [6, 7], [7, 7], [7, 3]];

export function gateTiles(biome) {
  const trees = biome === 1 ? riverTrees : clearingTrees;
  return Array.from({ length: size * size }, (_, index) => [index % size, Math.floor(index / size)])
    .filter(([x, z]) => (biome !== 1 || x !== 4) &&
      ![start, ...trees, ...gems].some(([tx, tz]) => x === tx && z === tz));
}

export function pathToGate(biome, target) {
  const ground = new Set(gateTiles(biome).concat([start], gems, [[4, 4]]).map(tile => tile.join(',')));
  const paths = [[start]];
  ground.delete(start.join(','));
  for (const path of paths) {
    const [x, z] = path.at(-1);
    if (x === target[0] && z === target[1]) return path;
    for (const tile of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) {
      if (ground.delete(tile.join(','))) paths.push([...path, tile]);
    }
  }
  return [];
}
