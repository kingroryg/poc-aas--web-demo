# Contributor directory

The directory, homepage contributor count and review board portraits come from `proof-of-control-contributors.csv`. The current file lists 169 people in four groups. Keep the original six columns, one entry per line, with members of each group together in display order. Enclose fields containing commas in double quotes. Rebuild after changing the CSV.

The `Link type` field selects the icon and accessible name beside the external arrow. Use `LinkedIn`, `X` or `Website`. Add any new destinations to `profileIcons` in `src/pages.mjs` before building.

The Society’s image optimizer supplied 96 × 96 WebP thumbnails for the 167 photo links. Store each thumbnail in `public/portraits/` under its source filename with a `.webp` extension. Ken Huang’s directory thumbnail is `ken-huang-96.webp`. His testimonial uses the larger `ken-huang.webp`. An empty photo field displays a plain circle. A photo link without a matching local file stops the build.

`organizations.json` lists the selected affiliations in display order. The directory shows an organization only when its full name appears in a contributor’s role. Selecting one searches all groups, and visitors can then narrow the results by group or edit the search.

## Perspectives

Each entry in `perspectives.json` quotes the speaker directly. Check every excerpt against the [Society’s full statements](https://advancedaisociety.org/proof-of-control#voices) and keep each speaker’s name, role and profile with their words. The ellipsis in Ken Huang’s excerpt marks the passage between his opening and closing sentences. These statements are separate from membership in the contributor directory.

The selected passages also appear in coverage of the launch for [Charles Iheagwara](https://courierpr.com/release/advanced-ai-society-launches-proof-of-control-for-open-ai-verification-09f459), [J. Christopher Giancarlo](https://www.europacircuit.com/future/advanced-ai-society-joins-linux-foundation-unveils-open-verification-standard-for-autonomous-agents), [Clay Shirky](https://bizscoreai.com/blog/proof-of-control-v1-draft-open-verification-ai-agents/), [Bruce Schneier](https://advancedaisociety.org/announcements/joins-linux-foundation-open-verification-ecosystem) and [Noah Ringler](https://thenextweb.com/news/advanced-ai-society-linux-foundation-proof-of-control).

The directory supplies the portraits of Charles Iheagwara and Bruce Schneier. The four additional portraits are 256 × 256 WebP images served by the Society’s image optimizer from its [Ken Huang](https://advancedaisociety.org/headshots/portraits/ken-huang.jpg), [J. Christopher Giancarlo](https://advancedaisociety.org/headshots/portraits/chris-giancarlo.jpg), [Clay Shirky](https://advancedaisociety.org/headshots/portraits/clay-shirky.jpg) and [Noah Ringler](https://advancedaisociety.org/headshots/portraits/noah-ringler.jpg) photos.
