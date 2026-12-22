# HTML Showcase

English · [简体中文](README.zh-CN.md)　|　[45-second trailer](docs/media/showcase.mp4) · [Install](INSTALL.md) · [Skill ZIP](docs/media/html-showcase.zip) · [Examples](examples/)

**Turn an outline into one interactive HTML file.** Present a study, walk through a product or teach a class. Your audience can switch scenarios, replay a decision and zoom in on an illustration. The finished presentation works offline.

HTML Showcase is a portable [Agent Skill](https://agentskills.io/specification) for Codex, Claude Code, Cursor, Gemini CLI and other assistants. The same files work with a local Python interpreter.

[![HTML Showcase gallery with a stack of glass slides and four demos](media/gallery-en.webp)](docs/media/showcase.mp4)

## Try it in a minute

1. Download the project and open [docs/index.html](docs/index.html) in a browser. On a repository file viewer, download the files first.
2. Switch to **EN**, choose **Signal Lab**, then **Start demo → Compare costs**.
3. Switch from **Costly misses** to **Costly reviews** and press **Replay**. Watch the preferred model change even though both score 90%.

Each file in [docs/decks](docs/decks/) stands on its own. To share a talk, send that single HTML file. To share the gallery, keep the entire `docs/` directory together.

| Demo | What to try | Pages | Editable outline |
| --- | --- | ---: | --- |
| [HTML Showcase](docs/decks/showcase-en.html) | Walk through the skill and enlarge a diagram | 5 | [JSON](examples/showcase/en.json) |
| [Signal Lab](docs/decks/signal-en.html) | Compare the cost of two types of errors using simulated data | 5 | [JSON](examples/signal/en.json) |
| [Side B](docs/decks/side-b-en.html) | Rehearse a passage with two musicians in a fictional app | 4 | [JSON](examples/side-b/en.json) |
| [Moon Lab](docs/decks/moon-en.html) | Explore three phases and try a lamp-and-ball activity | 4 | [JSON](examples/moon/en.json) |

[![Moon Lab switches from crescent to full Moon and zooms in](media/preview.gif)](docs/media/showcase.mp4)

*Excerpt from the bilingual trailer. The gallery and all four presentations are available in English and Simplified Chinese.*

## Install for your agent

**No terminal needed for setup.** Open [the gallery](docs/index.html) from the downloaded project, choose **Get skill**, select your agent and copy the displayed folder path. Extract the [skill ZIP](docs/media/html-showcase.zip) and place the entire `html-showcase` folder at that path in your project.

Prefer the command line? From this repository, choose one target and replace `../my-project` with the path to an existing project.

~~~sh
python3 tools/install.py --list
python3 tools/install.py claude-code --project ../my-project
~~~

Use `codex`, `cursor`, `gemini-cli`, `opencode` or `workbuddy` in place of `claude-code` for those tools. The installer leaves existing copies intact. [Installation guide and verification results](INSTALL.md) · [All 80 targets](tools/targets.json)

Open a new chat in the project and try this prompt.

> Use HTML Showcase to turn my lab notes into a five-minute interactive talk for first-year students. Let them choose between two explanations, then reveal the evidence step by step. Keep the numbers exactly as given. Deliver one offline HTML file.

Codex users can also invoke `$html-showcase` directly. If your assistant cannot execute scripts, have it prepare `deck.json` using the [field guide](skills/html-showcase/references/authoring.en.md) and build locally. Set `lang` to `en` or `zh` for the controls. The slide text stays in the language you write.

## Build and edit without an agent

The builder uses Python 3.9+ and the standard library. A modern browser with JavaScript enabled is enough to present. From the project root, run the following commands.

~~~sh
python3 skills/html-showcase/scripts/build.py examples/moon/en.json -o out/moon.html
python3 skills/html-showcase/scripts/build.py --unpack out/moon.html -o out/edit
# Edit out/edit/deck.json, then rebuild under a new name.
python3 skills/html-showcase/scripts/build.py out/edit/deck.json -o out/revised.html
~~~

`--unpack` recovers the outline and supplied images from an HTML Showcase file. Use a new destination folder. Manual changes to the embedded CSS or JavaScript need to be ported separately.

Start small with a title and one content page. Save this as `deck.json` and substitute that path for `examples/moon/en.json` above.

~~~json
{
  "lang": "en",
  "title": "One rehearsal",
  "summary": "What can we improve in ten minutes?",
  "pages": [
    {
      "title": "Pick a step",
      "flow": [
        {"label": "Listen", "text": "Mark the bar where the tempo slips."},
        {"label": "Repeat", "text": "Play the bar slowly three times."},
        {"label": "Return", "text": "Play the whole phrase at full speed."}
      ]
    }
  ]
}
~~~

Use one layout per page. Choose `points`, `flow`, `explore`, `scenes`, `people`, `metrics` or `table`. Keep images next to the JSON or in a subfolder. Run `python3 skills/html-showcase/scripts/build.py --icons` to list bundled icons. The [field guide](skills/html-showcase/references/authoring.en.md) and [examples](examples/) cover the full format.

| Outline | Research |
| --- | --- |
| ![Selecting a step in the authoring process](media/outline-en.webp) | ![Comparing inspection costs](media/research-en.webp) |
| **Product** | **Classroom** |
| ![Side B concept presentation](media/product-en.webp) | ![A first quarter Moon](media/classroom-en.webp) |

## Present and share

- Use **← / →** to navigate, **N** for the outline, **F** for fullscreen and **Esc** to dismiss. On touchscreens, swipe across the slide or use the menu.
- Review the entire outline, speaker notes, source links and images before sharing. The HTML embeds the source material. External references open only when selected.
- Large images increase file size. Use compressed illustrations and preview long text on both desktop and mobile.

## Maintain the gallery

~~~sh
python3 tools/build.py
python3 tools/package.py
python3 -m unittest discover -s tests -v
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
~~~

Open [the local gallery in English](http://127.0.0.1:8000/?lang=en). The first two commands regenerate the agent selector, examples and skill ZIP. Screenshots and the trailer are separate editorial assets. Optional browser checks require Node.js, Playwright and Chrome. Run `node tests/browser.cjs` for file mode or `node tests/browser.cjs http://127.0.0.1:8000/index.html` while serving the gallery.

The static website is entirely inside [docs/](docs/). It can be served from a subdirectory, including GitHub Pages. There is no backend, analytics script or external font dependency.

## License and credits

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md). Lucide and Feather icon notices are embedded in the generated HTML. Moon Lab uses original illustrations and links to [NASA Science](https://science.nasa.gov/moon/moon-phases/).
