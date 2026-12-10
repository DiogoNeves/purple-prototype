export const demoMechanic = {
  name: 'Double jump',
  summary: 'A second jump in mid-air.',
  gains: 'Lets players recover from a jump they mistimed.',
  costs: 'Makes short gaps easier and changes which platforms are reachable.',
  undo: 'Medium — later levels may rely on the extra height.',
};

export const startingPoints = [
  { question: 'Target platform', answer: 'Web browser', aspect: 'Platform' },
  { question: 'Visual style', answer: 'Pixel art', aspect: 'Art' },
];

export const questions = [
  {
    id: 'mechanic',
    title: 'Core mechanic',
    prompt: 'How should the player interact with the world?',
    stage: 'Shape',
    aspect: 'Gameplay',
    critical: true,
    options: [
      {
        name: 'Run and jump', summary: 'Simple, familiar and quick to build.',
        gains: 'Fast to build, easy to test, familiar to players.',
        costs: 'Less unique, narrower long-term depth.',
        undo: 'Low — can evolve later.',
      },
      {
        name: 'Run, jump and dash', summary: 'More expressive movement and skill.',
        gains: 'More room for timing and expressive movement.',
        costs: 'More tuning, especially around gaps and landings.',
        undo: 'Medium — levels may depend on the dash.',
      },
      {
        name: 'Exploration (Metroidvania)', summary: 'Richer gameplay, but a bigger scope.',
        gains: 'More room for discovery and returning to old places.',
        costs: 'Needs a map, gating and more levels to test.',
        undo: 'High — changes how the whole world fits together.',
      },
    ],
  },
  {
    id: 'level',
    title: 'Level design',
    prompt: 'What shape should the first level take?',
    stage: 'Build',
    aspect: 'Gameplay',
    options: [
      { name: 'Gentle climb', summary: 'A short climb that teaches the jump.', gains: 'Easy to learn by playing.', costs: 'Limited replay value.', undo: 'Low — swap the platform layout.' },
      { name: 'Long jumps', summary: 'Fewer platforms with wider gaps.', gains: 'Makes timing matter.', costs: 'Mistakes carry more weight.', undo: 'Low — shorten the gaps.' },
      { name: 'High route', summary: 'A steeper stack of platforms.', gains: 'Gives the player a clear goal overhead.', costs: 'Harder to read on a narrow screen.', undo: 'Low — lower a few platforms.' },
    ],
  },
  {
    id: 'progression',
    title: 'Progression',
    prompt: 'What should mark the end of a run?',
    stage: 'Detail',
    aspect: 'Gameplay',
    options: [
      { name: 'Reach the beacon', summary: 'One clear destination.', gains: 'The player can see where to go.', costs: 'One reason to play again.', undo: 'Low — add another objective later.' },
      { name: 'Collect three stars', summary: 'A reason to visit every platform.', gains: 'Rewards exploring the route.', costs: 'Adds a count to track.', undo: 'Low — remove the pickups.' },
    ],
  },
];

export const gameType = {
  id: 'game-type', title: 'Game type', stage: 'Direction', aspect: 'Gameplay', critical: true,
  prompt: 'What kind of game are we building?',
  options: [
    { name: 'Side-view platformer', summary: 'Jump across a short route to a beacon.', gains: 'One clear path and a familiar jump.', costs: 'Exploration is mostly left to right.', undo: 'High — changes movement and level layout.' },
    { name: 'Isometric adventure', summary: 'Explore a small pixel-art island.', gains: 'Room to explore in four directions.', costs: 'Needs landmarks to make navigation readable.', undo: 'High — changes movement and level layout.' },
  ],
};

const adventureQuestions = [
  {
    id: 'adventure-movement', title: 'Movement', stage: 'Shape', prompt: 'How should the explorer get around?',
    options: [
      { name: 'Walk', summary: 'Explore the island at a steady pace.', gains: 'Easy to steer around trees.', costs: 'Long routes take more time.', undo: 'Low — adjust the walking speed.' },
      { name: 'Walk and sprint', summary: 'Hold Shift or use Sprint to move faster.', gains: 'Get across the island faster.', costs: 'Tighter turns take more care.', undo: 'Low — walking remains available.' },
    ],
  },
  {
    id: 'adventure-map', title: 'Island layout', stage: 'Build', prompt: 'Where should the route take the explorer?',
    options: [
      { name: 'Woodland clearing', summary: 'Find the gate past a cluster of trees.', gains: 'Landmarks make the island easy to learn.', costs: 'One small area to explore.', undo: 'Low — terrain is independent of movement.' },
      { name: 'River crossing', summary: 'Find the bridge and cross to the far bank.', gains: 'The bridge gives the journey a landmark.', costs: 'One narrow crossing channels the route.', undo: 'Low — swap the terrain preset.' },
    ],
  },
  {
    id: 'adventure-goal', title: 'Quest', stage: 'Detail', prompt: 'What should the explorer do before leaving?',
    options: [
      { name: 'Reach the gate', summary: 'Follow the trail to the gate.', gains: 'Start playing with a single clear goal.', costs: 'Little reason to leave the main route.', undo: 'Low — an objective can be added later.' },
      { name: 'Find the three gems', summary: 'Collect every gem to unlock the gate.', gains: 'Rewards exploring different corners.', costs: 'The player needs to track what is left.', undo: 'Low — remove the collection requirement.' },
    ],
  },
];

export function buildQuestions(adventure) {
  return [gameType, ...(adventure ? adventureQuestions : questions)];
}

export function resolveBuild(questions, choices) {
  return Object.fromEntries(questions.map(question => {
    const index = choices[question.id] ?? 0;
    return [question.id, question.options[index]?.recipe ?? index];
  }));
}

export function notebookText(questions, choices) {
  const entries = questions.map((question) => {
    const option = question.options[choices[question.id]];
    if (!option) return `## ${question.title}\n\nOpen. ${question.prompt}`;
    return `## ${question.title}\n\nChosen option: ${option.name}\n\n- Gains: ${option.gains}\n- Costs: ${option.costs}\n- Reversibility: ${option.undo}`;
  });
  return ['# Little Worlds', ...startingPoints.map(({ question, answer }) => `- ${question}: ${answer}`), ...entries].join('\n\n') + '\n';
}
