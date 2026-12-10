# Working on Purple

Read [PROTOTYPE.md](PROTOTYPE.md) and [DECISIONS.md](DECISIONS.md) before changing a flow. Use the [design principles](DESIGN_PRINCIPLES.md) for interface changes. Read [the handoff](docs/handoff.md) when starting a new chat. Use Codex to build and verify the smallest change that answers the current usability question.

- Prioritise the decision flow. Keep the implementation cheap to replace, including the UI, data model and rendering stack.
- Keep the prototype bounded to one or two fictional projects. Little Worlds is the current fixture. Add behaviours only when they help exercise a decision primitive.
- Treat questions, options, trade-offs, experiments, selection and compilation as working names and testable hypotheses. Ask Diogo to define multiplayer when the design reaches collaboration.
- Keep the decision workspace and playable three.js preview side by side on larger screens. Check the stacked layout, controls and navigation at phone width.
- Keep human-readable decision data easy to inspect, diff and export. Evolve the Markdown example as primitives become clear.
- Run `npm ci` and `npm run build`. For flow changes, open port 4173, walk through the changed flow, and include a screenshot or short video when it makes the change easier to review. See [Preview and capture](docs/preview.md).
- Use a private, owner-only ChatGPT Site when Diogo asks to compare design options. Include the current design as a baseline when available, make the options easy to inspect on desktop and phone, and let Diogo pick a direction and leave comments. Verify owner-only access before sharing the review link.
- Record consequential product and technical decisions in [DECISIONS.md](DECISIONS.md), with the context, choice and trade-offs.
- Keep the public README short and visual. Use fictional data and public-safe assets in the repo and in captures.
- Commit and push verified changes as you go. Use small, focused commits and follow the repo’s commit style. If there is no established style, use a short imperative summary.
