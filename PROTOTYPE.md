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

Open **Trade-offs** on the **Core mechanic** row, compare **Run and jump** with **Run, jump and dash**, and select **Run experiment** to try one in the game preview. Close or reopen the card as you work. Choose an option when ready, move to the next question, or **Compile** to play the current set of choices. Open **Notebook** to inspect or download the Markdown. In the **Core mechanic** trade-offs card, select **Add an option** to watch **Double jump** type itself into the list.

Decisions reset on reload. The AI interaction uses a scripted response. Compile maps choices to prebuilt variants of Little Worlds. The exploration option adds a collect-and-reach objective in the same level.

## Keyboard controls

- **Tab** and **Shift+Tab** move through the workspace. **Enter** or **Space** activates the focused button.
- On a question, **↑/↓** move between visible questions and **Home/End** jump to the first or last. **→/←** expand and collapse options. **Ctrl+Space** toggles expansion, and **⌘/Ctrl+↓/↑** expands or collapses.
- Press **→** again on an expanded question to enter its options. **↑/↓** move through options, **Enter** selects a draft, and **←** returns to the question.
- Open a tool with **Enter** to move into its card. **Esc** dismisses the card and returns focus to the tool. It also closes expanded options when focus is inside them.
- Tab to the game surface to play with the arrow keys and Space. Tab again to reach the game buttons.
