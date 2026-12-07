# Decisions

One short record per consequential choice. Use a numbered heading, status and date, followed by context, decision and consequences. This is a compact adaptation of [Markdown Architectural Decision Records](https://adr.github.io/madr/). Link superseding decisions when a choice changes. See the [MADR research reference](docs/madr.md) for the full template and its possible use in the Notebook.

## 0001 — Start with a disposable browser prototype

**Accepted · 2026-12-07**

**Context** — The prototype needs to answer usability questions, run on phones and computers, and be easy to replace.

**Decision** — Use a static Vite app, React for the decision screen, and a separate three.js game module. Begin with the Little Worlds fixture and scripted experiments. Keep the game and outline visible together on desktop.

**Consequences** — One build runs on a static host and a fresh checkout can run with no secrets. The mock supports comparing, trying, choosing and applying fixture options. Multiplayer, real AI, and the final application architecture stay open.

## 0002 — Make reviews reproducible and the public repo approachable

**Accepted · 2026-12-07**

**Context** — Diogo wants to develop with Codex and review changes on both phone and computer.

**Decision** — Use Codex HTTP Previews for in-progress cloud work, a browser capture command for review clips, and GitHub Pages as the first public host. Apply the MIT license, as used by [Hermes Agent](https://github.com/NousResearch/hermes-agent/blob/main/LICENSE) and [OpenClaw](https://github.com/openclaw/openclaw/blob/main/LICENSE). Keep the README short and visual, and revisit the repo structure with Diogo as the flow changes.

**Consequences** — Development requires Node and npm. Captures also need Chromium. GitHub Pages serves a shared static demo once the repo and workflow are enabled. In-progress previews depend on the task environment.

## 0003 — Explore Markdown at the edge

**Proposed · 2026-12-07**

**Context** — Decisions should be readable and diffable outside Purple. The primitives and their relationships are still evolving.

**Decision** — Start with fixture data in code and expose selected decisions through a Markdown Notebook and download. Treat the exported headings and trade-off bullets as a format sketch.

**Consequences** — The demo can change quickly. Import, disk writes, stable IDs in the file format, and round-tripping can wait until the experience needs them.
