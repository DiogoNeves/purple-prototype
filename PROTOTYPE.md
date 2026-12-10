# Prototype goals

Purple is a way to make and test decisions while developing a project. Use this prototype to discover how that decision flow should work.

- Explore the core primitives with Diogo as the flow takes shape. Move quickly enough to replace the implementation when a different approach helps test the idea.
- Show where the flow helps someone iterate faster. Explore how the same flow could make multiplayer easier once Diogo has defined what multiplayer means for Purple.
- Keep development work and a playable game visible together on a computer. Preserve both in a usable stacked layout on a phone.
- Work with one or two fictional projects. Start with Little Worlds, a small three.js platformer. Use the game to expose a decision's consequence through play.
- Record short videos of specific flows once the interactions are clear. Start with compare → experiment → choose → compile and identify which additional flows are worth showing as the primitives evolve.
- Develop with Codex on local and cloud machines. Keep setup reproducible, the preview easy to reach, and changes easy to review through screenshots or clips.
- Make the project open source with a short, visual README. Review the public structure with Diogo as the project evolves.
- Test whether human-readable files can carry the decision model. Begin with Markdown export and revise or drop the format if it slows down the usability work.

## Starting loop

The starting preview is a side-view platformer. Open **Game type → Trade-offs**, select **Isometric adventure**, and run an experiment to try walking around the island. Choose that option to open the adventure questions under **Gameplay**. Try a river crossing and a gem quest, then **Compile** to play them together.

Use **Add an option** in Trade-offs to name a variant and choose its playable preset. Double jump is available as a preset under Core mechanic. Choose an option to save it to the outline, and use **Notebook** to inspect or download the active decisions. The browser saves choices, added options and the last compiled build locally. Experiments leave those choices and the compiled build intact. Ask AI uses a scripted response.

Click a bullet to zoom into a section or question. The chevron expands it in place. Use breadcrumbs to return to a parent.

Use **All**, **Design**, or **Implementation** to change which questions the outline shows. Zoom into **Island layout** and switch aspects to compare **Trail visibility** with **Tree collision**, with the chosen layout in view. **Next question** looks for an unanswered decision in the active aspect. The Notebook and game build use the whole project.

## Keyboard controls

- **Tab** and **Shift+Tab** move through the workspace. **Enter** or **Space** activates the focused button.
- On a question, **↑/↓** move between visible questions and **Home/End** jump to the first or last. **→/←** expand and collapse options. **Ctrl+Space** toggles expansion, and **⌘/Ctrl+↓/↑** expands or collapses.
- Press **→** again on an expanded question to enter its options. **↑/↓** move through options, **Enter** selects a draft, and **←** returns to the question.
- Open a tool with **Enter** to move into its card. **Esc** dismisses the card and returns focus to the tool. It also closes expanded options when focus is inside them.
- **⌘/Alt+.** zooms into the current outline row and **⌘/Alt+,** returns to its parent.
- Use **Play with keyboard** or focus the game surface to play. The preview shows when the game owns the keyboard. **Esc** returns focus to your decision row. On phones, use the touch controls and **Back to decisions**.
