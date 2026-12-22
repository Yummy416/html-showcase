# Authoring an HTML Showcase presentation

Use UTF-8 JSON and plain text, with `\n` for line breaks. Keep the stage readable from the back of a room. Put a short title on the left, an image relevant to the talk on the right and one primary action below the opening sentence. Use the same deep navy, white, ice blue and amber throughout. Reserve animation for actions that explain a change.

## Cover and assets

Only `title` is required for a cover. For English controls set `lang` to `en`. The default is `zh`. Body text is never translated. Optional keys include `brand`, `brandIcon`, `kicker`, `summary`, `hero`, `heroAlt`, `heroFit`, `homeLabel`, `coverNote`, `primary` and `jump`. A jump looks like `{"label":"Compare","target":"cost","icon":"Eye"}` and needs an existing body page ID. With `cover` set to `false`, provide nonempty `pages` and omit cover-only fields.

For a `wide` hero prepare a 16∶9 image with a nearly empty left half in #020c1a. Position the subject around 75% of the width and 50% of the height. Keep its edges away from navigation. Use `heroFit` set to `object` for a transparent illustration. Omit `hero` to use the bundled cover. Use approved assets or create an original visual. Keep labels in HTML when possible.

Place media beside the outline or below it. Use paths like `art/moon.webp` with forward slashes. Absolute paths, parent traversal, `./` prefixes and URLs are rejected. PNG, JPEG, WebP, GIF, AVIF and static self-contained SVG are supported. Use `alt` with every `image`. List available icon and illustration names with `--icons`. Use the names without their internal prefixes, for example `"icon":"Moon"` or `"art":"stack"`.

## Content pages

Give each page a `title` and a short `nav`. An optional `id` starts with an ASCII letter and uses only letters, digits, hyphens and underscores. Keep `home` reserved. Add `lead` for a setup, `note` for the outline and `takeaway` for a closing thought. A page or list item may include `source` with a label and optional public HTTP(S) URL. Links open on demand.

Choose one content key per page. Entries except table rows need a `label` and meaningful content. Common keys are `text`, `icon` and `source`. A `rows` value is an array of pairs, e.g. `[["Review","Two minutes"]]`. Do not supply internal fields like `kind` or `items`.

| Key | Content | Typical limit |
| --- | --- | --- |
| `points` | Label and text. Add a page-level `focus` or `image` with optional `caption`. | 5, or 4 beside a graphic |
| `flow` | A sequence of steps, optionally with `title` and `detail`. | 5 |
| `explore` | A switchable detail with optional `title`, `tag`, `meta` and `rows`. Pick one of `art`, `image` or `diagram`. Each of 2–5 diagram nodes has a label and an icon, illustration or image. Node text is visible on zoom. | 5 |
| `scenes` | Each scenario needs `text`, `rows` and `result`. Optional `title`. Set page-level `input`, `output` and `notice` for column titles and assumptions. | 5 |
| `people` | Use `label` for a person, `tag` for a role and `rows` for facts. Optional `title`. | 4 |
| `metrics` | Each item has a nonnegative numeric `value`. Set the same `unit` for the page. | 6 |
| `table` | Specify `columns` with at least two headings. Rows must match that width. Use strings or numbers. | 7 |

A single lead, focus or image can stand alone. The builder estimates length, rebalances short tails and appends `-2`, `-3`, etc. to continuation IDs. Repeated fields must make sense across the split. Use `split: false` only for content already checked at presentation size.

## Example

~~~json
{
  "title": "A rehearsal",
  "lang": "en",
  "pages": [
    {
      "id": "practice",
      "nav": "Practice",
      "title": "Where does the beat slip?",
      "scenes": [
        {"label":"Solo","text":"Start slowly.","rows":[["Tempo","75%"],["Repeat","Three times"]],"result":"Return to the full phrase."},
        {"label":"Band","text":"Ask for a count-in.","rows":[["Cue","Two beats"]],"result":"Play through the chorus."}
      ]
    }
  ]
}
~~~

Test a 1280×720 projection and 390×844 phone viewport offline. Try arrows, Home, End, N for the outline, F for fullscreen, Esc to dismiss, and a horizontal swipe on blank slide space. Scroll large tables independently.
