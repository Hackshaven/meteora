# Meteora

A 3D science island for the web browser, to explore alone or with whoever else is there. Walk, fly, swim and ride the monorail between areas with very different climates, and fill in a field log of 23 activities. There's a guided tour and a treasure hunt too.

It's inspired by an island in Second Life from 2006. It isn't a copy, and it isn't an official NOAA product.

## How it's put together

There's no build step. `public/` holds the whole site: plain scripts plus three.js 0.160.0 from jsDelivr and the Overpass font from Google Fonts.

| File | What's in it |
| --- | --- |
| `index.html` | Page, styles and the order scripts load in |
| `data.js`, `art.js` | Data snapshots and pictures |
| `co2.js` | NOAA's monthly and annual carbon dioxide readings from Mauna Loa, and how to update them |
| `land.js` | Ground, water, areas and signposts (`POSTS`) |
| `clouds.js` | Every cloud but the hurricane's, from a few cumulus to a thunderstorm and the storm over Tornado Alley |
| `game.js` | Movement, camera, field log (`LOG`, `SPOT`, `WIN`) and the main loop |
| `exhibits.js` | The first activities and the monorail |
| `orion.js` | The hurricane hunter, drawn from NOAA's photos of its two WP-3D Orions |
| `storm.js`, `skyward.js`, `prairie.js`, `forecast.js` | Hurricane flight, space weather and satellites, tornado, forecasting |
| `water.js`, `sea.js`, `fauna.js` | Waterfront and deep sea, undersea life, land animals |
| `ocean.js` | The sea offshore, with waves set by a live buoy reading, and the boat trip out to it |
| `twins.js` | Live weather in each land, its signs, and the size of the island's waves |
| `replay.js` | Five famous storms to replay, one from each land's real place |
| `past.js` | Ice cores and tree rings |
| `hall.js` | Crawford Hall: its floors and walls (`HOUSE`), the history of NOAA (`PAST`), the auditorium and its seats |
| `talk.js` | Live talks as the audience sees them: the auditorium's screen, the sound, raised hands |
| `host.html`, `host.js` | The presenter's page, and the one that makes host links |
| `sphere.js` | The big globe: live Earth, TerraViz datasets, the kiosk and its screen |
| `orbit.js`, `orbit-body.js` | Orbit, the guide at the globe: where it goes and what it says, and its looks, which are TerraViz's |
| `weather.js`, `stations.json`, `zones.json` | The live weather map: terrain, station reports, warnings and the view from above |
| `radar-worker.js` | Unpacks NOAA radar slices and stacks them into 3D storms, off the main thread |
| `hunt.js` | Treasure hunt and cave |
| `sound.js` | Everything you can hear, and the speaker button |
| `stories.js`, `stories-data.js` | Data stories, the Today on Meteora board and the Battery tide gauge, and the saved records they use |
| `nav.js`, `tour.js` | Map and compass, guided tour (`STOPS`) |
| `company.js` | Visiting together: other people, waving, group tours, and keeping the exhibits the same for everyone |

A new activity needs an entry in `LOG`, `SPOT` and `WIN`, a board on a nearby signpost, a tour stop, and a data story.

## Visiting together

Visitors see each other walk, swim and fly, and can wave (the hand button, or H). Anyone can lead a group tour from the field log: others are asked to join, and the guide's Next button moves everyone. "Explore on my own" in the field log turns all of this off for that visitor.

There's no chat and nobody types a name. The server only passes numbers and dataset ids (`src/park.mjs` lists the messages) and names like "Teal Otter" come from two lists in `company.js`, so there's nothing to moderate. It keeps nothing once a visitor leaves.

The big globe and the weather map are shared. When someone loads a dataset, or moves the map, changes its layers or replays the storms, everyone near that exhibit sees it. Only the choice is sent, and each visitor's own device loads the data. People take turns: a choice holds for 5 seconds before someone else can change it, or 2 minutes for a guide with a group. It lasts until everyone has left the island. In the code, `G.shares` says what an exhibit shows, `company.js` compares and sends it, and `SHOW` in `park.mjs` lists what's allowed.

The rest of the island is shared too:

- **Climate:** one Warming slider for everyone, so the ice, the sea level, the reef and the beaver ponds match.
- **Tsunami:** anyone can start one, at most once a minute. People at the Storm Coast have to run. Everyone else is told and carries on.
- **Monorail:** four trains follow a timetable worked out from the time of day (`makeRail` in `exhibits.js`), so they're in the same place for everyone and nothing is sent. The server's clock is used, in case a visitor's is wrong. You step onto the train nearest the station.
- **Rides:** others see you on the monorail, the balloon, in the submersible and in the P-3 while it's near the island. The robot dive, the view from orbit, the trip out to the buoy and the secret cave are out of sight.
- **Auditorium:** others see who is sitting where, and the screen shows everyone the same slide.
- **Launch, storm and aurora:** people nearby see the rocket go up and the storm cross the prairie, and hear when the warning goes out. The aurora after a space weather shift is out for everyone until it passes or someone brings back the day.
- **Storm replays:** one at a time for the whole island, and everyone sees the same step. Whoever started it can stop it.
- **Kelp forest:** one forest. Each device works out the years for itself from the last change anyone made.
- **Animals:** the seal and the caribou keep an eye on every visitor. Each device decides for itself from where people are.

The field log, the treasure hunt, the waterfront jobs, the forecast, the calls in the storm and space weather shifts, and the sliders for tree rings, ice cores and Mauna Loa stay personal, so everyone gets to work them out.

To share something new, add an entry to `G.shares`, its name to `SH` in `company.js`, and what's allowed to `SHOW` and `TURN` in `park.mjs`. Keep the three in the same order.

Each copy of the island is one Durable Object, a `Park`, with up to 30 people. When it's full, the next visitor goes to another copy, up to 4. An island sends its visitor's position about 4 times a second, and only while someone else is there and they're moving. On Cloudflare's free plan that's roughly 130 hours of steady movement a day, all visitors added together. Past that, people simply explore alone until midnight UTC.

## Crawford Hall

A building you can walk into: a two-story lobby, the history of NOAA around the balcony, a 50-seat auditorium, the forecast center and a broadcast booth. It's inspired by the hall on the 2006 island, not a copy of it.

`HOUSE` in `hall.js` lists the floors and walls as plain boxes. The same lists draw the building, stop people and the camera at its walls, let you stand on either floor, and tell the walking directions where the doors are. To change a room, change the lists.

`PAST` holds NOAA's history as 13 dates, checked against the pages in `src` and `also` (the 2006 page doesn't give the year). The balcony panels and the auditorium's screen both draw from it. The screen follows the island's clock, so everyone sees the same slide, and "Fill my screen" shows it full size, which helps on a phone.

Seats are shared: others see you sitting (pose 8), and a taken seat is skipped. A copy of the island holds 30 people, so the hall can't fill all 50 seats yet. While you're in the auditorium with its doors shut, the rest of the island isn't drawn.

## Live talks

A presenter opens a private host link (`/host#talk=…`), shares their screen and microphone, and presses Start. It works from a computer, or from an iPhone with iOS 27. People in the auditorium see that screen on the big screen and can fill their own with it. The sound starts when they sit down. They can raise a hand, which the presenter sees under their made-up name, but they can't speak or type. People elsewhere on the island are told a talk is on, and the What's on desk shows the next one.

Some office networks block this kind of video. Cloudflare's TURN service would get through, but everyone watching would hold a pass to it that could run up traffic outside the limits below, so it isn't used.

The screen and voice go to [Cloudflare Realtime](https://developers.cloudflare.com/realtime/sfu/), which passes them to everyone watching. `src/talk.mjs` makes the introductions. It's one Durable Object, `Stage`, for the whole island, so a talk reaches every copy of it.

- **Host links:** the manager page (`/host#manage=…`) makes one for each talk. A link works until 12 hours after the start time. It can be replaced or cancelled there, which also takes whoever is using it off the stage. Only a hash of each link is kept.
- **Limits:** 60 people watching, four hours a talk, one talk at a time. Cloudflare gives away 1,000 GB a month and charges $0.05 a GB after that (checked January 2027), so talks stop taking viewers at an estimated 840 GB and end at 960 GB. Fifty people for an hour is up to about 36 GB.
- **Phones held sideways:** an iPhone films its screen as if it were upright. The presenter picks Sideways before sharing, and the picture is turned for the audience (`turn`).
- **The microphone:** an iPhone can take it away when another app or page makes a sound. `host.js` watches for that, tells the audience and tries to get it back. While a device is presenting, the island stays silent on it.

Talks are off until these secrets are set on the Worker (`npx wrangler secret put NAME`, or the Cloudflare dashboard). Never put them in this repository.

| Secret | What it is |
| --- | --- |
| `SFU_APP`, `SFU_SECRET` | The ID and secret of a Realtime SFU app |
| `HALL_KEY` | A long random word of your own, in letters and numbers only. It goes in the manager page's address |

`visit11` in `tests/` runs a whole talk with a pretend screen, and `relay.js` stands in for Cloudflare. The top of `visit11.js` says how to start it. `node tests/stage.mjs` checks the rules that are hard to reach that way.

## The weather map

[MapLibre GL JS](https://maplibre.org) draws the map flat and out of sight, and `weather.js` lays that picture over real terrain on the pavilion floor. Station reports come from aviationweather.gov through the Worker (`/wx/stations`), because that site doesn't let other websites read it. Warnings come straight from api.weather.gov. Many list forecast zones instead of a shape, so `zones.json` holds simplified outlines of those zones. Storms come from NOAA's MRMS radar mosaic on Amazon, which covers the lower 48 states: phones load 8 height slices and larger screens 12. The color key on screen (`RAIN` in `weather.js`) has to match `COLOR` in `radar-worker.js`. If the map or the stations won't load, a map saved on December 28, 2026 stays in its place.

## Live weather in the lands

Each land has a twin, a real place whose latest weather report sets its sky, wind, rain and snow:

| Land | Twin | Station, and its backup |
| --- | --- | --- |
| Ice Bay | Utqiaġvik, Alaska | PABR, PAWI |
| Coral Coast | Key West, Florida | KEYW, KNQX |
| Prairie Airfield | Norman, Oklahoma | KOUN, KOKC |
| Storm Coast | Newport, Oregon | KONP, K6S2, and buoy 46050 for the waves |
| Meteora Plaza | Boulder, Colorado | KBDU, KBJC |

`TWINS` in `twins.js` lists them, and the Worker's `/live/lands` asks for the same stations, so change both together. A reading more than three hours old isn't used, and neither is a temperature far from what both stations have been saying. If a land has no good report, it shows a saved one and its sign says so. Sensors fail one at a time, so a report can lack its wind or its sky. The sign then says it wasn't reported, and the land borrows the look from another recent report.

`twins.js` turns a report into the look of a land (`now` on each entry of `CLIMATES`), and `air` and `blend` in `game.js` mix the lands together as you cross between them. The title screen, the balloon, the submersible, the hurricane flight and the trip offshore keep the look chosen for them (`was`). The size of the island's waves is live everywhere.

The lands share one clock, so it's day in all of them, even when it's night at the twin. Everyone sees the same weather because everyone reads the same reports, so nothing is sent between visitors.

`twin1` in `tests/` shows today's weather. `twin2` puts in weather of its own, from a gale to a flat calm, and checks how odd reports are handled. `twin3` checks the waves in small and very big seas, `twin4` checks what happens when the reports don't load, and `twin5` checks that the title screen keeps its look.

### Clouds

`clouds.js` draws the clouds as volumes, by following rays through them on the graphics card. They come from the same reports as the rest of the weather:

| Report | Clouds |
| --- | --- |
| Few, scattered, broken | Cumulus with flat bases, filling about that share of the sky |
| Overcast | One gray sheet, thicker and darker when it rains |
| Thunderstorm | A tower with an anvil, rain under it and lightning inside |
| Based at 20,000 feet or higher | Thin streaks of ice cloud |

A lower reported base is lower here too, though heights are squeezed to fit the island. The cloud shapes are made up. The amount, the height, the rain and the thunderstorms come from the reports. Airports don't report what kind of cloud it is, so drawing partly cloudy skies as cumulus is a choice, and one height is used for all of a land's low clouds: that of the layer covering the most. Anvils really spread with the wind up at the storm's top. Here they follow the wind at the ground, which is the only one reported. When the aurora is out, the clouds thin so you can see it.

They're drawn at half the screen's detail or less, and get blurrier if frames come slowly. `sky1` in `tests/` takes pictures of each kind of sky. `sky3` checks odd reports, the aurora and stutters. `sky2` measures how much of the sky the clouds fill, and prints new `LEVELS` for `clouds.js` if you change their shapes.

### Storm replays

The card beside each sign can replay a famous storm from that place:

| Land | Storm | Strongest gust in the reports |
| --- | --- | --- |
| Ice Bay | The storm of August 2000 at Utqiaġvik | 64 mph |
| Coral Coast | Hurricane Irma at Key West, 2017 | 94 mph |
| Prairie Airfield | The Fourth of July windstorm at Norman, 2026 | 92 mph |
| Storm Coast | The Great Coastal Gale at Newport, 2007, with seas up to 40 feet | 83 mph |
| Meteora Plaza | The March 2003 blizzard, from the Broomfield airport near Boulder | 29 mph |

A replay must never pass for live weather. Its sign turns orange and says "REPLAY, NOT LIVE", and the panel at the top of the screen says so too while you're in that land. On a tour, a line at the top says it. It lasts about a minute, then the live weather comes back.

`STORMS` in `replay.js` holds the reports, copied from the airports' own (the [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/request/download.phtml) keeps them) and from [buoy 46050's 2007 file](https://www.ndbc.noaa.gov/station_history.php?station=46050). What an airport didn't report, the sign says is missing. The 64 mph at Utqiaġvik is a peak that the report names between two readings, so the sign itself reaches 63. `PLAYS` in `park.mjs` has to match how long each one lasts, and `replay1` checks that. `replay1` and `replay2` play all five, and `visit8` checks that two visitors see the same thing.

## The big globe

The globe starts as the live Earth: the real day and night line, city lights, and a cloud picture that's replaced about every ten minutes. The kiosk beside it loads any dataset from [TerraViz](https://terraviz.zyra-project.org), including its videos, dates, color scales and descriptions.

TerraViz doesn't let other websites read its catalog directly, so `src/worker.mjs` passes it along under `/tv/`. The Worker only answers this site, only fetches from the hosts it lists, and stores nothing. If TerraViz is down, the globe stays on the live Earth.

### Inside the big sphere

The white sphere above the globe shows the same picture on the inside. Fly in through its wall, or choose "Go inside the globe" on the kiosk's card. There's a glass platform in the middle with its own kiosk and screen, and either kiosk changes both spheres.

Both spheres use the same textures, so a video is loaded and decoded once. Seen from within, a globe's map runs backward, so the inner shell is mirrored (`shell` in `sphere.js`) and copies the small globe's rotation. East stays on the right, and whatever faces the kiosk outside is straight ahead of you inside. `BALL` in `land.js` holds the sizes.

While the camera is in there, it only draws what's on layer 1 (the shell, the platform and people), so nothing outside costs anything. Anything new inside has to be put on that layer too. `globe3` in `tests/` goes in and out, checks which way round the map is, and takes pictures. `visit10` checks two visitors in there together.

### Orbit

Orbit is TerraViz's guide character. It circles the globe, and when somebody lingers nearby it drifts over and asks, once per visit, whether they have any questions. Ignored for 15 seconds, it goes back. "Ask Orbit" on the globe's card, or a tap on Orbit, calls it over at any time, inside the big sphere too. Each visitor has their own: nobody else sees where it goes or what was asked. What it puts on the globe is shared, by the same rules as the kiosk.

Questions go to the Worker (`/orbit/ask`, in `src/orbit.mjs`), which passes them to TerraViz's own Orbit, so both sites give the same answers. TerraViz writes the instructions, finds the datasets, keeps Meteora to a daily limit and may load a dataset only when the visitor asked. It gets the question, up to two earlier ones with their answers, what's on the globe and the date it's showing, and a random tag for the visitor that lasts until the page is closed.

To turn that on, a TerraViz admin adds Meteora under "Places that can use Orbit" on the node profile page, as a place with a key. Save the key as a secret named `ORBIT_KEY` on the `meteora` Worker (Cloudflare: Settings, Variables and Secrets). Never put it in this repository. Without the key, Meteora answers by itself, as described below. It also does when TerraViz can't be reached, takes over 12 seconds or refuses the key. It doesn't when TerraViz says the day's limit is spent or its admin turned Orbit off.

The backup, in the same file, looks up fitting datasets in TerraViz's search, writes the instructions and asks Llama 4 Scout on Cloudflare Workers AI. The reply is a few sentences and at most one action. `check` only lets through actions on its list and datasets TerraViz has, and turns a load nobody asked for into a button. Questions aren't stored. Facts come from what the model knows, which can be out of date: `CHECKED` in `orbit.mjs` is a short list of corrections, each with its source, and it's read with every question.

The backup has a limit of its own. Cloudflare gives an account 10,000 free neurons a day, and TerraViz's own Orbit uses the same ones. `DAILY` in `orbit.mjs` stops Meteora at 4,000 (each question sets aside the most it could cost, and hands back the rest), and the rate limit `ASK` holds one address to 8 questions a minute. Past the day's limit, or without the AI, Orbit still suggests datasets. The count is kept by a `Park` named `orbit` that has no visitors.

Each answer comes with a mood (happy, excited, surprised, solemn, unsure), and `play` in `orbit.js` turns it into a short run of TerraViz's expressions and gestures. `check` makes the mood solemn when the talk is about harm, and has Orbit nod or shake its head when an answer starts with yes or no. Orbit also points at the globe, dozes off when left alone in a talk, and giggles when tapped.

Its looks and gestures are built from TerraViz's source into `public/orbit-body.js`. To update them, clone TerraViz next to this folder and run `node tools/orbit/build.mjs ../terraviz`.

`orbit1` to `orbit6` in `tests/` follow it around with made-up answers, and `node tests/ask.mjs` checks the Worker's side. With `npm run dev`, real questions use your Cloudflare account.

## Waves offshore

The boat on the Storm Coast goes out to whichever buoy is reporting the highest seas, the same one the Today on Meteora board shows. `ocean.js` builds that sea from 24 waves. Their lengths, headings and timing are fixed and follow the island's shared clock, so everyone sees the same waves. The buoy's wave height, period and wind only set how tall each wave is and how much of the sea is white. A buoy reports the average height of the highest third, so single waves run smaller and bigger. `swell1` in `tests/` measures an hour of the sea and checks it against the reading.

The shader moves the surface, and `SWELL.at` does the same sums for the buoy, the boat and the swimmer, so change both together. If frames come slowly out there, `STEPS` lowers the detail.

## The sea around the island

`makeWater` in `ocean.js` draws the island's own sea, `ISLE`, from 16 waves. The open east side, where the Storm Coast is, gets the seas that buoy 46050 off Newport, Oregon is measuring. If that buoy is quiet, the next ones along the coast stand in. The west side lies in the island's shelter and stays at about a foot and a half. `ISLE.size` sets all of this. Waves shrink where the water gets shallow, then rise again as surf that follows the shoreline. The sea floor's height and the distance from shore come from a table that `makeLand` fills in.

`waterAt(x, z)` gives the height of the water with its waves. Use it to place anything that rides on them, such as a boat (`afloat` does that) or a swimmer. `stillAt` leaves the waves out. Use it for yes or no questions, such as whether someone is deep enough to swim or was caught by the tsunami, so a passing wave doesn't flip the answer. `makeWater` and `waterAt` do the same sums, so change both together. If frames come slowly while you walk, swim or fly, the sea switches to a simpler version. `isle2` in `tests/` checks the wave heights and that the drawn sea matches `waterAt`, and `isle1` and `isle3` take pictures.

## Sound

The island is silent until a visitor taps the speaker button, at the top of the screen or on a tour's card. Every visit starts silent. There are no recordings to download: `sound.js` makes each noise from filtered noise and a few tones, on the browser's audio thread.

- **Weather:** wind follows the live wind and gusts in the land you're in, and rain follows its report. Thunder comes a few seconds after each flash (visitors who ask for less motion hear it without the flash), only when the report has a thunderstorm in it. Of the five storm replays, only Norman's does. Snow makes no sound.
- **Sea:** surf is as loud as buoy 46050's waves are high, and each crash is timed to the line of surf at the nearest shore. The west side stays gentle. Offshore, the sea follows that buoy instead.
- **Under water:** sound from above goes dull and quiet. The reef crackles with snapping shrimp and goes quieter when it has bleached, and the orcas in the kelp forest call while there are any.
- **Rides, exhibits and wildlife:** the P-3's engines, the monorail, the submersible, the workboat, the rocket, the tornado and the town's siren, the tsunami and the beach's siren, the balloon's pop, splitting ice and gulls. On the balloon, the world fades out as the air thins.

`listen()` looks at the island about ten times a second and says how loud each part should be. `voice()` turns that into sound. To add a noise that lasts, add it to `PART` and call `put` in `listen`. For one that happens once, add it to `HIT` and push it onto `hits`. A part is only built while it can be heard.

`sound1` in `tests/` checks what's heard where. `record` saves each place to a sound file in `tests/out`, so you can listen without the island, and prints how loud it is. `ONLY=gale,reef node tests/run.js d:record` picks some of them. Phone speakers play very little below 400 Hz, so give every sound something above that.

## Data stories

Every activity has a data story, and so does the tide gauge on the Storm Coast. "Data story" on a station's card opens it, and the field log lists all 24. Each one goes in the same order: what the instruments say right now, a question to answer before you see the data, the chart that settles it, what happened next, and a link to the source.

To add one, write an entry in `T` in `stories.js`:

- `now` returns the live reading as `[headline, sentence, time]`, and `old` is a saved one with its date. If the live reading doesn't load, the story shows the saved one and says so. Every story with `now` needs an `old`. Saved pictures are in `public/saved`. To check them all, run the `tale1` scene with `OFFLINE=1`. A story with no live reading uses `past`, a sentence of background.
- `q` is the question. `pick` lists the answers, and `range`, `number` and `tap` are other ways to answer. `right` says which answer is correct, from live data if need be.
- `show` draws the charts, `then` is what happened next, `src` lists the sources, and `act` adds buttons that change something on the island.

Most readings come straight from NOAA and NASA. A few offices don't let other websites read their files, so the Worker passes those along under `/live/` (`FEEDS` in `src/worker.mjs`). It answers only this site and only for the addresses it lists.

The Today on Meteora board on the plaza checks five live feeds when you're near it, puts the most unusual reading at the top and offers to walk you to that station. `LINES` in `stories.js` sets how unusual each kind of reading is.

Stories stay personal, like the field log. The aurora from the space weather story follows the real forecast for the night, and only the visitor who asked for it sees it.

## The hurricane hunter

`orion.js` draws N42RF, one of NOAA's two WP-3D Orions, at full size. The shape is code and the paint is a canvas, so there's no model file to load and no outside license. It carries the plain name and tail number, but not the NOAA emblem or the seabird on the real tail: NOAA asks for written consent to use its emblem on sites it doesn't sponsor. `orion1` takes its picture from every side and fails if any part is inside out. `orion2` checks the parking spot, takeoff and landing.

## Running it

`npm install`, then `npm run dev`.

`node tests/serve.mjs 8124` does the same without Wrangler, for places where Wrangler can't reach the internet.

To check it, run `npx playwright install chromium` once, then `node tests/run.js d:n7 m:q2`. Each file in `tests/` apart from `run.js`, `helpers.js` and `walk.js` is a scene. `d:` plays it in a desktop window and `m:` in a phone-sized one. The `visit` scenes need the real server, so start `npm run dev` and add `BASE_URL=http://localhost:8787/`. Run them one or two at a time. Every other scene explores alone.

Some scenes print what they saw for you to read rather than deciding pass or fail. Three or four at a time is plenty, since they draw 3D without a graphics card. With `GPU=d3d11` on Windows, `metal` on a Mac or `gl` on Linux they use the one in your computer, which is much faster.

## Putting it online

Cloudflare deploys every push to `main` as the Worker `meteora`, at <https://meteora.erichackathorn.workers.dev>. The site is open to anyone with the link. `public/_headers` asks search engines not to list it while it's a prototype.

## License

[Apache 2.0](LICENSE), except for a few stills of the 2006 island. [NOTICE](NOTICE) lists those and the public data the island uses.
