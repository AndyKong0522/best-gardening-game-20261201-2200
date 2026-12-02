// Each scene uses the real garden actions and stops on a fixed frame.
export function stageShot(name, world) {
  if (!['sow', 'grow', 'harvest'].includes(name)) return { screen: 'title', cursor: 2, tool: 'water' };

  const sow = () => {
    world.tend(3, 0);
    world.tend(6, 1);
    world.tend(3, 'water');
    return world.tend(9, 2);
  };
  const planted = sow();
  if (name === 'sow') return { screen: 'play', cursor: 9, tool: 2, event: planted };

  for (const index of [1, 2, 4, 6, 8]) world.tend(index, 'water');
  world.nextDay();
  const watered = world.tend(2, 'water');
  if (name === 'grow') return { screen: 'play', cursor: 2, tool: 'water', event: watered };

  world.tend(8, 'water');
  world.nextDay();
  for (const index of [0, 1, 4, 5, 7, 10]) world.tend(index, 'harvest');
  for (const index of [0, 4, 10]) world.tend(index, 0);
  world.tend(3, 'harvest');
  world.tend(4, 'water');
  world.nextDay();
  world.tend(10, 1);
  const event = world.tend(2, 'harvest');
  return { screen: 'play', cursor: 2, tool: 'harvest', event };
}
