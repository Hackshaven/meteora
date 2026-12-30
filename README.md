# Meteora

A single-player 3D science island for the web browser. Walk, fly, swim and ride the monorail between areas with very different climates, and fill in a field log of 22 activities. There's a guided tour and a treasure hunt too.

It's inspired by an island in Second Life from 2006. It isn't a copy, and it isn't an official NOAA product.

## How it's put together

There's no build step. `public/` holds the whole site: plain scripts plus three.js 0.160.0 from jsDelivr and the Overpass font from Google Fonts.

| File | What's in it |
| --- | --- |
| `index.html` | Page, styles and the order scripts load in |
| `data.js`, `art.js` | Data snapshots and pictures |
| `co2.js` | NOAA's monthly and annual carbon dioxide readings from Mauna Loa, and how to update them |
| `land.js` | Ground, water, areas and signposts (`POSTS`) |
| `game.js` | Movement, camera, field log (`LOG`, `SPOT`, `WIN`) and the main loop |
| `exhibits.js` | The first activities and the monorail |
| `storm.js`, `skyward.js`, `prairie.js`, `forecast.js` | Hurricane flight, space weather and satellites, tornado, forecasting |
| `water.js`, `sea.js`, `fauna.js` | Waterfront and deep sea, undersea life, land animals |
| `past.js` | Ice cores and tree rings |
| `sphere.js` | The big globe: live Earth, TerraViz datasets, the kiosk and its screen |
| `weather.js`, `stations.json`, `zones.json` | The live weather map: terrain, station reports, warnings and the view from above |
| `radar-worker.js` | Unpacks NOAA radar slices and stacks them into 3D storms, off the main thread |
| `hunt.js` | Treasure hunt and cave |
| `nav.js`, `tour.js` | Map and compass, guided tour (`STOPS`) |

A new activity needs an entry in `LOG`, `SPOT` and `WIN`, a board on a nearby signpost, and a tour stop.

## The weather map

[MapLibre GL JS](https://maplibre.org) draws the map flat and out of sight, and `weather.js` lays that picture over real terrain on the pavilion floor. Station reports come from aviationweather.gov through the Worker (`/wx/stations`), because that site doesn't let other websites read it. Warnings come straight from api.weather.gov. Many list forecast zones instead of a shape, so `zones.json` holds simplified outlines of those zones. Storms come from NOAA's MRMS radar mosaic on Amazon, which covers the lower 48 states: phones load 8 height slices and larger screens 12. The color key on screen (`RAIN` in `weather.js`) has to match `COLOR` in `radar-worker.js`. If the map or the stations won't load, a map saved on December 28, 2026 stays in its place.

## The big globe

The globe starts as the live Earth: the real day and night line, city lights, and a cloud picture that's replaced about every ten minutes. The kiosk beside it loads any dataset from [TerraViz](https://terraviz.zyra-project.org), including its videos, dates, color scales and descriptions.

TerraViz doesn't let other websites read its catalog directly, so `src/worker.mjs` passes it along under `/tv/`. The Worker only answers this site, only fetches from the hosts it lists, and stores nothing. If TerraViz is down, the globe stays on the live Earth.

## Running it

`npm install`, then `npm run dev`.

`node tests/serve.mjs 8124` does the same without Wrangler, for places where Wrangler can't reach the internet.

To check it, run `npx playwright install chromium` once, then `node tests/run.js d:n7 m:q2`. Each file in `tests/` apart from `run.js`, `helpers.js` and `walk.js` is a scene. `d:` plays it in a desktop window and `m:` in a phone-sized one. Some scenes print what they saw for you to read rather than deciding pass or fail. Three or four at a time is plenty, since they draw 3D without a graphics card.

## Putting it online

Cloudflare deploys every push to `main` as the Worker `meteora`, at <https://meteora.erichackathorn.workers.dev>. The site is open to anyone with the link. `public/_headers` asks search engines not to list it while it's a prototype.

## License

[Apache 2.0](LICENSE), except for a few stills of the 2006 island. [NOTICE](NOTICE) lists those and the public data the island uses.
