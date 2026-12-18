# Trip Check: prototype for brief 7 (schedule accuracy and reliability)

Three live pages, one cases page and one remote control. No install and no keys. Needs Python 3; the tests need Node. The map needs internet.

## Run it

1. Run `python3 server.py` (or `./run.sh`, which also opens a browser). The server keeps everything in memory and writes nowhere.
2. Open these in separate tabs:
   - http://127.0.0.1:8770/rider.html
   - http://127.0.0.1:8770/staff.html
   - http://127.0.0.1:8770/driver.html
   - http://127.0.0.1:8770/demo.html
3. `index.html` (cases and proof) also works straight from the file, without the server.

`--port N` picks another port.

## The pages

| Page | Who it is for | What it is |
|---|---|---|
| `rider.html` | The customer | The dev site's real results page (Prizren to Prishtina), saved without its scripts, with Trip Check's parts added. A state badge after the price slot, a live line, a "Live map" pill, "Buses on the road now", "I am taking this bus", "Previous lines". |
| `staff.html` | Travel staff | Travel admin look. "Live board" (`#board`) and "Road" (`#road`). The sidebar also opens `index.html`: "This week's cases", "Rider page preview", "Operator link", "Proof", "What changes where". |
| `driver.html?op=<operator>&bus=<label>` | The driver | One link per bus. One button: "Nis / Start". The server finds the departure by itself. |
| `demo.html` | The presenter | Remote control: the demo clock, the demo buses and riders, driver links, traffic data. No demo buttons are on the other pages. |
| `index.html` | Travel staff | Cases, rider page preview, operator link, proof, what changes where (data to 06-12-2026). |

The pages use Travel's own font list (no web font), so they look as the real site does in the same browser.

### `rider.html`

- Each departure shows its state after the price slot, and a live line when the bus is moving.
- "Live map" opens a real map (Leaflet on OpenStreetMap tiles). Without internet it falls back to a drawing of the route.
- "Buses on the road now" shows every bus moving on the route.
- "I am taking this bus" shows only from 30 minutes before the time at the rider's stop until the bus has left (or 20 minutes after the time when there is no live information). A tap asks "Are you taking this bus?" and the rider confirms with "Yes, I am taking it". One bus at a time per rider. The server refuses an early tap.
- "Previous lines" holds buses that left. Under it, a thin strip asks "Did it come in the end?", but only a rider who confirmed and whose bus time has passed. No answer counts as no answer, never as "did not come".
- "Open in Google Maps" is a free link for road traffic. We pay for no traffic data.

### `staff.html`

- "Live board": today's 8 departures, each with its best proof, "Needs your OK", "Done automatically today" and what gets written down.
- "Road": the route map with buses, slower sections and rider road reports.

### `driver.html`

- Open `driver.html?op=<operator>&bus=<label>` (for example `driver.html?op=Halimaj%20Reisen&bus=Bus%201`). `demo.html` lists one link per operator under "Driver links".
- One button: "Nis / Start". The server matches the phone to one of that operator's departures by itself. It asks "Where is this bus going?" only when two departures fit. When none fits it keeps sharing, unmatched.
- Without `?op=` the page asks once "Which company is this bus?" and remembers it.

### `index.html`

- "This week's cases": 91 cases at 52 operators. 66 "Riders asked", 10 "Needs your OK", 1 hidden by itself, 14 "Edited, watching" (`build.py`). The column "Chance it repeats" shows the measured share reported again within 4 weeks (weekend slots; weekdays are not measured). The buttons read "Hide on Sundays" or "Hide on Saturdays" and open a confirm dialog with "Hide" and "Cancel". For a trip we sell, the dialog says ticket sales stop too. Undo brings it back.
- "Rider page preview": what riders see. A hidden departure is not listed on that kind of day.
- "Operator link": the optional one-tap link: "Qarkullon", "Nuk qarkullon të dielave" (or "të shtunave", or "më" on weekdays), "Orar tjetër". Every answer, and no answer, has an outcome.
- "Proof": the rule replayed on 16 weeks, edits against untouched trips, the "did your bus come?" answers, the table "How much to trust a report", money.
- "What changes where": every change by part of Travel.

## Drive the demo from `demo.html`

1. Press "Reset day". The clock shows 13:38, paused.
2. Press "×20" or "×60" to run the clock, "Pause" to stop it.
3. Under "Departures", each row has buttons: "bus leaves on time", "bus leaves 9 min late", "bus stays at the station", "bus stands still on the road", "bus leaves the usual road", "rider on board shares location", "operator says not running", and rider buttons ("3 riders get on", "2 riders say no", answers at Suharekë, "2 riders report a jam ahead"). The 13:00 Arbëria Turist also has "rider says the time is wrong".
4. "Driver links" opens `driver.html` for each operator. "Traffic data" adds or clears simulated delays on two road sections.

## Try a real phone

Browsers give a page the phone's location only over HTTPS or on localhost.

1. Run `python3 server.py --lan --https`. It makes a self-signed certificate (needs `openssl`) and prints the address to open on the phone.
2. On a phone on the same Wi-Fi, open that address and accept the certificate warning once.
3. Open a `driver.html?op=...&bus=...` link and press "Nis / Start". The page sends the phone's real position.

Not tried on a real phone in a real bus. `--lan` has no login: demo only, never on a public network.

## The three rules

1. **Built for GPS as the truth.** No bus has a device yet, so this part is simulated. A device in the bus only sends its position. The server works out which departure it is, when it left, where it is and the arrival times. Riders are the fallback: their answers, or a rider's phone on board. Riders see that label: "No signal from the bus".
2. **Staff only approve.** The logic acts by itself. Staff see "Needs your OK", one recommended action per item, and a "Done automatically today" log. Nobody is told to call an operator.
3. **No fix waits for an operator.** Messages go out automatically (mock), the link is optional, and silence never blocks anything.

## What is real and what is simulated

| Real | Simulated or mocked |
|---|---|
| The 91 cases, their evidence and 12-week history (warehouse, read-only) | Sending any message to an operator: nothing is sent |
| Operators, routes, times, bookable or not, logged edits | The operator link and its answers; timetable edits and hides (they change only this browser or this demo) |
| The 16-week replay, the edit-against-control test, the hide-step test, the trust ladder | Which trips the "Rider page preview" lists per weekday: operating days are not in the warehouse, so all live trips are shown |
| Rider answers to "did your bus come?" (site tracking, 26-10 to 06-12) | Live: the clock, the demo bus devices (the server writes the positions a box would send), the demo riders and the rider's phone on board |
| Live: the 8 departures, operators, times and open cases (warehouse). Three are confirmed on the site's Sunday list (13:45 Halimaj Reisen, 14:05 Sharri, 14:50 Shpejtimi), two are not listed there on Sundays (13:00 Arbëria Turist, 14:50 Erlines), three could not be checked | Live: four Sundays of measured departures (all simulated) for the 13:45 Halimaj Reisen (so one demo day can show a time change) |
| Live: the 5 stops, their order and coordinates, from the public Travel site. Days since each time was last changed (warehouse, 13-12) | Live: traffic values on the road sections; Prishtina Mall's position (typed in by hand); minutes lost per confirmed road report (assumed) |
| The rider page's look: the dev site's own results page and stylesheets | The site's times at the stops in between are one copied template, not measured |
| Real phone GPS on `driver.html` with `--lan --https` | Not tried on a real phone in a real bus |

No customer data is used: reports are counts per trip and day. Nothing was written to any live system.

## Tests

- `python3 server.py --test`: drives the live logic without a browser and prints one ok line listing what it checked.
- `python3 server.py --port 8771`, then `PORT=8771 node test-live.js`: clicks through the rider, driver, staff and road screens against that server. It resets the demo day, so use a second port and leave the demo server alone.
- `node test.js .`: runs `index.html` without a browser, taps every operator answer, hides and undoes on the cases page and checks the rider page preview follows. It also fails if the rider page shows report history.

## Files

- `index.html` and `data.js`: the cases page. `build.py` turns `data/*.tsv` into `data.js`, assigns each case its stage and checks the totals. `data/queries.sql`: the SQL for each TSV.
- `server.py`, `app.js`, `rider.html`, `staff.html`, `driver.html`, `demo.html`, `tc.css`, `admin.css`, `site.css`: the live part. `run.sh` starts the server.
- `test.js`, `test-live.js`: the tests above.

## Existing code used

- `travel/`: a saved copy of the dev site's results page (`results.html`) and its stylesheets. This is Gjirafa Travel's own front end, not our code. `rider.html` is built on it.
- `vendor/leaflet.js` and `vendor/leaflet.css`: Leaflet 1.9.4, the open-source map library.
- Map tiles: OpenStreetMap's public tile server.
- Everything else was written for this hackathon.
