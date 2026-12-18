# Trip Check

**Gjirafa Hackathon 2 (11–14 Dec 2026) · Brief 7: Schedule accuracy and reliability (Gjirafa Travel)**
Built by Olti Ramadani with Claude Code.

Riders follow our timetable to the station and the bus does not come. Since May they pressed "my bus did not come" **14,802 times**, and there was no way to tell which reports to trust or what to do with them. Trip Check turns those reports into a short weekly list for staff and, once buses send their position, shows riders whether each bus is really coming.

**Status:** working prototype on real Travel data. Go-live agreed with the Travel team on 13 Dec 2026; step 1 needs no new code.

▶ **Watch:** [`media/story.mp4`](media/story.mp4) (2 min, one real case) · [`media/demo.mp4`](media/demo.mp4) (click-through of the prototype)

<p align="center">
  <img src="screenshots/phone-live-map.png" width="300" alt="Live map on a phone: the next bus to the rider's stop, 5 min late, its stops and arrival time">
  &nbsp;&nbsp;
  <img src="screenshots/phone-results.png" width="300" alt="Travel results on a phone with a live status on each departure">
  <br><em>What a rider sees: every bus on the route on a live map, and the timetable with a live status on each departure.</em>
</p>

## Our focus: trust first

The goal is rider trust: **make Gjirafa Travel the source of truth for every bus in Kosovo**, the place people check because it is right. That has to come before the next steps, a Travel app and making every Kosovo line bookable online. Nobody installs an app or pays in advance for a bus they are not sure will come.

Today the audience is there but the trust is not: in Kosovo **3 in 10,000** people who search a trip buy a ticket; in Albania it is **4 in 100**.

How we see it, step by step:

1. **Every report counts.** Rider reports become a weekly list of trips to fix; staff fix the days and times. *(now, no new code)*
2. **Every bus on the map.** Bus devices show riders whether their bus is really coming; riders fill in where a bus sends nothing.
3. **Line by line, all of Kosovo.** Each line becomes one riders can rely on, until Travel is the timetable people trust.
4. **Then the next step is simple:** the Travel app and online booking on every line, built on times riders already believe.

## What the data showed

All from the Travel data warehouse (`dw_travel`, read-only, counts per trip and day, no customer data).

- **The times are mostly right; the days are wrong.** Our Prishtina times match the bus station's own table for 406 of 510 trips. Reports pile up on weekends: per 100 listed departures, 11.9 on Sundays, 4.3 on Saturdays, 2.5 on weekdays.
- **Repeated reports are a strong signal.** Replayed over 16 weeks: 0.9% of (trip, kind of day) slots received 17% of the next week's reports, 19 times chance.
- **The more days, the surer.** A weekend trip reported on 1 / 2 / 3 / 4+ different days was reported again within 4 weeks 19% / 43% / 56% / 79% of the time.
- **Fixing works.** When staff edited a trip, its reports fell 88% (76 → 9); untouched trips fell 56%.

## What was built

| Part | Who uses it | What it does |
|---|---|---|
| Weekly cases | Travel staff | **91 cases a week instead of 14,802 raw reports.** Each case is one trip on one kind of day, with its evidence and the chance it repeats. Most run by themselves (riders are asked); about 10 need one staff click, e.g. "Hide on Sundays", with Undo. |
| Rider page | Riders | Travel's real results page plus a status on every departure (live, has not left, did not come, no information), a live map, and "I am taking this bus". Riders never see raw reports. |
| Live board + driver link | Staff, drivers | One link per bus, one Start button. The server matches the phone to its departure and works out where the bus is and when it arrives. If the bus sends nothing, a rider's phone on board is the fallback. |

Three rules behind it: **GPS is the truth** (a device in the bus; riders only as fallback), **staff only approve** (the logic proposes, nobody is told to call anyone), **no fix waits for an operator**.

## Screens

### For riders

<p align="center">
  <img src="screenshots/phone-trip-details.png" width="250" alt="Trip details: where I am waiting, report heavy traffic or an accident, bus state live 5 min late from the bus device">
  &nbsp;
  <img src="screenshots/phone-stops.png" width="250" alt="Stops timeline: left Prizren 13:04, left Suharekë 13:39, the bus is here, about 14:45 at Prishtina Mall">
  &nbsp;
  <img src="screenshots/phone-no-signal.png" width="250" alt="A bus with no device: No live position, timetable only, state No information">
  <br><em>Trip details with road reports from riders · where the bus is, stop by stop · a bus with no device says so plainly instead of guessing.</em>
</p>

![Live map, full screen: every bus on the route, the next one to the rider's stop with its stops and arrival time](screenshots/live-map-fullscreen.png)
*The live map full screen: every bus on the route, and the one that reaches your stop next.*

![Rider page on desktop: Travel's results page with a live status on each departure and the buses on the road](screenshots/rider-page.png)
*Travel's own results page with Trip Check added: a live status on each departure and "Buses on the road now".*

### For Travel staff

| | |
|---|---|
| ![Weekly cases](screenshots/weekly-cases.png) **Weekly cases:** the trips riders keep reporting, with one recommended action each | ![Live board](screenshots/live-board.png) **Live board:** today's departures and their best proof; staff only approve |
| ![Road](screenshots/road.png) **Road:** the buses, slower sections and rider reports on the map | ![Proof](screenshots/proof.png) **Proof:** the rule replayed on 16 weeks of real reports |

### For drivers

<p align="center">
  <img src="screenshots/driver-link.png" width="280" alt="Driver page: one bus, on the road 9 min late, matched automatically to the 13:45 departure">
  <br><em>One link per bus, one Start button. The phone only sends its position; the server matches it to the 13:45 departure by itself.</em>
</p>

## How it works

- **Stack:** one Python file (`server.py`, standard library only) and plain JavaScript pages. No build step, no dependencies to install, no keys. Leaflet for the map.
- **Live part:** a bus device (or a driver's phone) only sends its position. The server finds which departure it is, when it left, where it is on the route, how late it is and the arrival time at each stop, using the traffic measured by the bus ahead. With no device, riders' answers and a rider's phone on board fill in.
- **Cases:** `build.py` turns the warehouse exports in `data/` into the weekly case list and checks the totals. The SQL behind every export is in [`data/queries.sql`](prototype/data/queries.sql).
- **Tests:** `python3 server.py --test` drives the live logic; `node test.js .` clicks through the cases page. Details in [`prototype/README.md`](prototype/README.md).

```
media/          the 2 videos
screenshots/    the pictures in this README
prototype/      the working app
  server.py     live server: GPS, matching, delays, arrival times
  app.js        rider, staff, driver and demo pages
  index.html    weekly cases and proof (data from data.js, built by build.py)
  data/         warehouse exports and queries.sql
  travel/       saved copy of Travel's results page (base of the rider page)
```

## Run it

Needs Python 3 (tests need Node). The map needs internet.

```
cd prototype
python3 server.py
```

1. Open http://127.0.0.1:8770/rider.html.
2. Press **Map of all buses**, then **Demo: put 3 real trips on the road**.
3. For the phone view, make the window narrow or open `rider.html?where=mall&rider=viewer`.
4. Staff: `staff.html`. Driver: `driver.html`. Demo remote control (clock, buses, riders): `demo.html`.

## Real vs simulated

- **Real:** the 91 cases and their history, operators, routes, times, the replays and tests above, rider answers from site tracking, stops and coordinates from Travel's public site.
- **Simulated:** everything live (the clock, the bus devices, demo riders, traffic). No bus has a device yet. Operator messages are a mock: nothing is sent.
- Nothing was written to any live system.

## Money, honestly

- Wrong times cost under **€100 a month** in measurable losses today, so **no euro gain is claimed**. The value is the trust that online booking and the Travel app need (see *Our focus*).
- Costs: about **8 developer-weeks** for the rider status, device feed and driver page; a device trial on the 5 most-reported operators (22+ buses) at **€946–1,122**; about **€200 a month** to run.
- The first measured effect comes from a 4-week holdout: half of the repeatedly reported weekend departures acted on, half left alone.

## Go-live plan

Agreed with the Travel team on 13 Dec 2026 (owner to be confirmed).

1. **Week 1, no new code:** staff use the weekly case list and change operating days in Travel admin.
2. **Weeks 1–4:** holdout test; every hide stays a staff click until the test shows automatic hiding is right often enough.
3. **Then:** the rider status, device feed and driver page; devices on the 5 most-reported operators.

## Data and code used

- **Data:** `dw_travel` (`user_feedback_daily`, `user_feedback_reason_daily`, `trip_timetable_updates`, `lines`, `operators`, `bus_orders`), site tracking, Travel's public pages, the Prishtina bus station departure table.
- **Existing code:** `prototype/travel/` is a saved copy of Travel's own results page; Leaflet 1.9.4; OpenStreetMap tiles. Everything else was written during the hackathon.
