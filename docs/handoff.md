# Purple prototype handoff

Read [AGENTS.md](../AGENTS.md), [the prototype goals](../PROTOTYPE.md), [the decision log](../DECISIONS.md), and [TODO.md](../TODO.md). Use [Preview and capture](preview.md) for the cloud setup and review artifacts.

## What works

Little Worlds is a playable three.js fixture. In **Core mechanic**, compare two options, run an experiment, choose one, and compile. The desktop layout keeps the decision outline beside the game. The phone layout stacks both panels and has touch controls. Notebook can export the current choices as Markdown.

Open **Add an option** and begin typing. The demo spells out **Double jump** and lets you add it, compare its trade-offs, try it in the game, choose it, and compile it. This is scripted. Choices reset on reload. The AI response is canned and Compile applies prebuilt game variants.

## Next design session

Review the option-entry interaction with Diogo. Then define the first choice-dependent question together, including what happens to its answer and experiment after changing the parent choice. Keep the implementation replaceable. The MADR research and the meaning of multiplayer remain open. The Notebook export is still a Markdown sketch.

## Starter prompt

> Continue the Purple prototype with me. Read AGENTS.md and docs/handoff.md. Run Little Worlds and open the HTTP preview on 4173. Start by showing me the Add an option flow and its Double jump experiment. I want to define the first choice-dependent question with you. Keep the implementation replaceable and record a short clip when the next flow is ready to review.
