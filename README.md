# Carolina Fieldnotes

## Publish an investigation

Add the article HTML with its title, description, canonical and social tags. Save its photograph in `assets/`. Include the source, photographer and license in the story.

Add one object to [the cover manifest](data/featured-investigations.json). Keep earlier stories in the file. Use plain text for `title`, `eyebrow`, `deck` and `imageAlt`, a unique lowercase slug for `id`, a local HTML path for `url` and an `assets/` path for `image`. Use a real calendar date in `YYYY-MM-DD` format. An article URL can include a fragment.

The newest date leads. The next three stories fill the side column. Ties follow file order. Dates rank stories immediately, including future dates. The December 12–15, 2026 dates for the four original features preserve their editorial order.

- `collection` selects the link that remains in the homepage grid after a story rotates out. Use `local` (default), `change` or `deep`.
- `aliases` adds search terms. The build preserves existing curated search results.
- `credit` supplies the homepage photo credit. Use `photoCaption` to show a caption and credit under the lead image. Set `photoSource` to link the original. If the photo has a public license, include both `license` and `licenseUrl`.

## Build and check

Run from the repository root with Python 3.10 or newer. No packages are required.

```sh
python3 -B tools/update_homepage.py
python3 -B tools/test_homepage.py
```

The build refreshes the static cover, social image, Place Index, search entries, sitemap and robots file. Leave the paired generation comments in `index.html` intact. The sitemap also includes HTML pages outside the manifest. The tests run in a temporary directory.

On a push to `main`, [the cover workflow](.github/workflows/cover.yml) runs the build for manifest, HTML and tool changes. It commits generated changes only when needed and requests a Pages rebuild. Running the build locally and committing its outputs alongside the article publishes everything in one revision.

## Editorial style and daily archive

Follow [VOICE.md](VOICE.md) for every feature, caption and cover description.

The archive rotates at midnight in the Carolinas. Its first story lives in the From the Archive block in `index.html` so it also works without JavaScript. Add other stories to the entries in [daily-archive.js](assets/daily-archive.js), with a location, headline, description, link text and internal path. Choose pages that have no other link on the cover. This rotation runs independently of the featured investigations.

## Population Explorer

Run `python3 -B tools/town_remoteness.py` after replacing the population workbook. This separate export requires `openpyxl`. It checks the municipal names, counties, census peaks and estimates against `assets/town-populations.json` before writing the 75 measured towns to `assets/town-remoteness.json`. Review the static findings, rankings and town profiles separately when the figures change.
