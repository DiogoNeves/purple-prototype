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

export function notebookText(questions, choices) {
  const entries = questions.map((question) => {
    const option = question.options[choices[question.id]];
    if (!option) return `## ${question.title}\n\nOpen. ${question.prompt}`;
    return `## ${question.title}\n\nChosen option: ${option.name}\n\n- Gains: ${option.gains}\n- Costs: ${option.costs}\n- Reversibility: ${option.undo}`;
  });
  return ['# Little Worlds', ...startingPoints.map(({ question, answer }) => `- ${question}: ${answer}`), ...entries].join('\n\n') + '\n';
}
