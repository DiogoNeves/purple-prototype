# Working on Purple

Read [PROTOTYPE.md](PROTOTYPE.md) and [DECISIONS.md](DECISIONS.md) before changing a flow. Read [the handoff](docs/handoff.md) when starting a new chat. Use Codex to build and verify the smallest change that answers the current usability question.

- Prioritise the decision flow. Keep the implementation cheap to replace, including the UI, data model and rendering stack.
- Keep the prototype bounded to one or two fictional projects. Little Worlds is the current fixture. Add behaviours only when they help exercise a decision primitive.
- Treat questions, options, trade-offs, experiments, selection and compilation as working names and testable hypotheses. Ask Diogo to define multiplayer when the design reaches collaboration.
- Keep the decision workspace and playable three.js preview side by side on larger screens. Check the stacked layout, controls and navigation at phone width.
- Keep human-readable decision data easy to inspect, diff and export. Evolve the Markdown example as primitives become clear.
- Run `npm ci` and `npm run build`. For flow changes, open port 4173, walk through the changed flow, and include a screenshot or short video when it makes the change easier to review. See [Preview and capture](docs/preview.md).
- Record consequential product and technical decisions in [DECISIONS.md](DECISIONS.md), with the context, choice and trade-offs.
- Keep the public README short and visual. Use fictional data and public-safe assets in the repo and in captures.
- Commit only when explicitly asked. Follow the repo’s commit style if one is established, otherwise check the last two or three commits and use a short imperative summary when there is no history.
