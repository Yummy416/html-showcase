---
name: html-showcase
description: Create, revise or unpack an interactive, offline HTML slide deck in one file for a live presentation, research talk, product demo or lesson. Use for clickable steps, illustrated comparisons, scenario replays or a browsable outline. 制作或修改可翻页、可回放的单文件 HTML 演示，适用于现场讲解、路演、研究汇报和互动课堂。Excludes ordinary websites, dashboards and native PPTX files.
---

# HTML Showcase

Build one self-contained HTML presentation from the user's material. Resolve all bundled files from the directory containing this `SKILL.md`. A host may provide its own skill loader. The builder needs only Python 3.9+ and the bundled assets. No account, model API, host-specific environment variable or network service is required by the builder.

## Shape the story

1. Use the user's language and latest corrections. Establish the audience, time budget, central question and final action from the material. Ask only about gaps that change the outcome. Preserve numbers, attribution and uncertainty. Label simulations.
2. Plan one takeaway per screen. Open a pitch with a benefit, a lesson with a phenomenon or a portfolio with a work. Let the substance determine the number of slides. Budget time for clicks and pauses. Keep key findings visible.
3. Use steps for a process, switchable diagrams for alternatives, replay for changing conditions, paired values for roles, bars for comparable quantities and a table for exact values. Use zoom for detail. Follow the user's exclusions.
4. Keep the dark navy stage, ice-blue diagrams, amber highlights, generous margins and persistent navigation. Pick one subject-specific visual on the right of the opening slide. Use authorized artwork, an original illustration or the bundled glass artwork. Never carry unrelated identities or private project material into a deck.

## Author and build

Read [the field guide](references/authoring.en.md) or [中文编排指南](references/authoring.md) for the schema and layout limits. Write UTF-8 `deck.json` and local media in a working directory. Keep the installed skill read-only. For a custom visual or interaction, work from a disposable copy of the template and preserve keyboard and mobile behavior.

The commands below use POSIX shell notation. Substitute real paths for `SKILL` (this folder) and `WORK` (the working folder). In a tool that runs processes directly, pass the resolved paths as separate arguments. Windows can use `py -3` in place of `python3`.

~~~sh
python3 "$SKILL/scripts/build.py" --icons
python3 "$SKILL/scripts/build.py" "$WORK/deck.json" -o "$WORK/show.html"
~~~

When revising an existing HTML Showcase presentation, recover the outline and supplied images into a **new** directory. Preserve approved content, stable slide IDs and custom edits. The unpacker does not recover modifications to the embedded template. Inspect other HTML formats separately.

~~~sh
python3 "$SKILL/scripts/build.py" --unpack "$INPUT_HTML" -o "$WORK/revise"
~~~

If the host cannot run programs, provide the complete JSON outline, any required local filenames and the exact build command for the user's environment. Distinguish this handoff from a built presentation. If assets cannot be transferred, use built-in icons or diagrams and omit the custom cover.

## Check and deliver

- Read the builder's page list. Count the cover and any automatic continuations. For a fixed count, edit and rebuild until it matches. Shorten or split dense content before reducing type size.
- With a browser, open the file offline. Check desktop and phone layouts, longest choices, the first and last pages, navigation, keyboard controls, fullscreen, zoom, replay, touch and the console. Fix defects and retest. State what could not be checked when browser tools are unavailable.
- Review embedded notes, images and sources before sharing. Remove private paths, secrets and internal commentary. Deliver the HTML file, page count and short playback instructions. Include working files only when requested.
