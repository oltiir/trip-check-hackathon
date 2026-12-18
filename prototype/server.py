"""Trip Check live: one small server that takes driver GPS pings and rider answers and turns them into
one status per departure. Run: python3 server.py   then open http://127.0.0.1:8770/rider.html
Add --lan to let phones on the same Wi-Fi open it (no login: demo only, never on a public network), --port N for another port."""
import json, math, pathlib, re, statistics, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

D = pathlib.Path(__file__).parent
DATA = json.loads((D / "data.js").read_text()[len("window.DATA = "):].rstrip().rstrip(";"))
# station coordinates from the public Travel site (the station map links in its search results), read 13-12-2026; the real route has 16 stops, the demo keeps these 5
STOPS = [("Prizren", 42.213079, 20.729396), ("Suharekë", 42.361876, 20.830483), ("Shtime", 42.433725, 21.037663),
         ("Lipjan", 42.525801, 21.122513), ("Prishtinë", 42.649798, 21.147031)]
INTENT_BEFORE_MIN, INTENT_AFTER_MIN = 30, 20   # "I am taking this bus" only from 30 min before the time at the rider's stop until it left (no live info: 20 min after)
NEAR_KM, LIVE_MIN, STRONG_NO_MIN = 0.4, 3, 15   # "at the stop" radius; a ping this fresh = live; a "no" counts after this many minutes
# shortcut: minutes lost per confirmed road report are assumed, not measured; replace with what tracked buses measure on reported sections
ROAD_MIN = dict(jam=10, accident=20)
OFF_KM, MOVE_KM, STAND_MIN, MATCH = 1, 0.15, 5, (-10, 30)   # off the usual road; "has moved"; standing still counts from; leave time vs timetable to match a trip
KINDS, REPORT_MIN, SNAP_KM, MEASURE_MIN = ("jam", "accident", "detour", "nostop"), 30, 2, 45   # report life; how far from the route a rider may be; how long a bus's measurement holds
SOURCE = dict(bus="bus ahead", riders="riders", provider="traffic data, simulated")
# real: days since each departure's timetable entry was last changed (warehouse, 13-12-2026); over a year = a time nobody has checked
# real: does the public site list the trip on Sunday (site check 13-12-2026); 'unknown' = could not be proven either way
SUNDAY = {517: "yes", 1797: "yes", 1438: "yes", 2735: "no", 12724: "no", 18904: "unknown", 1066: "unknown", 1133: "unknown"}
TOUCHED = {18904: 14, 2735: 367, 1066: 12, 517: 159, 1797: 0, 1133: 11, 12724: 6, 1438: 174}
ANSWER_KINDS = dict(on_time="yes", late="yes", other_bus="other", never="no")   # what a rider can say about how the bus went -> how the old logic sees it
OTHER_BUS_WINDOW = 60   # "another bus came": only departures this many minutes either side at the rider's stop
STALE_DAYS, HIDE_AT, AUTO_AT, CHECKS = 365, 3, 4, 3   # stale after; Sundays reported (with today) to recommend hiding; to hide by itself (trips we do not sell); "yes" days that clear a stale time
# simulated: three earlier Sundays of device-measured departures, so one demo day can show a time edit
HISTORY = {517: [("22-11-2026", "13:53"), ("29-11-2026", "13:55"), ("06-12-2026", "13:54")]}
MSG_GPS = "Pajisja GPS në autobusin tuaj ({dep} Prizren–Prishtinë) nuk po dërgon sinjal. Ju lutem kontrolloni që është në prizë."
MSG_HIDE = ("Nisja {dep} Prizren–Prishtinë nuk shfaqet të dielave sepse udhëtarët raportuan se nuk erdhi. Kthehet vetë sapo autobusi të niset me pajisjen e ndezur, "
            "ose shtypni: QARKULLON / NUK QARKULLON TË DIELAVE.")


def km(a, b):
    p, q = math.radians(a[0]), math.radians(b[0])
    h = math.sin((q - p) / 2) ** 2 + math.cos(p) * math.cos(q) * math.sin(math.radians(b[1] - a[1]) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


XY = [s[1:] for s in STOPS]
SEG = [km(XY[i], XY[i + 1]) for i in range(len(XY) - 1)]
CUM = [sum(SEG[:i]) / sum(SEG) for i in range(len(XY))]          # share of the route done at each stop
hm = lambda s: int(s[:2]) * 60 + int(s[3:5])
fmt = lambda m: "%02d:%02d" % (int(m) // 60 % 24, int(m) % 60)
CASES = {c["trip"]: c for c in DATA["cases"] if c["dt"] == "sun"}


def stop_times(path=D / "data" / "live-stops.tsv"):
    """Optional real times at the stops: trip_id <tab> stop name <tab> HH:MM. Lines that do not parse (a header) are skipped."""
    out = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            f = [x.strip() for x in line.split("\t")]
            if len(f) >= 3 and f[0].isdigit() and re.fullmatch(r"\d{1,2}:\d\d", f[2]):
                out[(int(f[0]), f[1])] = int(f[2].split(":")[0]) * 60 + int(f[2].split(":")[1])
    return out


def sched(r, times):
    """Timetable minute at each stop: the real time where the file has one, else spread by distance."""
    d, a = hm(r["dep"]), hm(r["arr"])
    return [times.get((r["trip"], s[0]), d + c * (a - d)) for s, c in zip(STOPS, CUM)]


STOP_TIMES = stop_times()
TRIPS = [dict(id=r["trip"], op=r["op"], bk=r["bk"], dep=hm(r["dep"]), arr=hm(r["arr"]),
              sched=sched(r, STOP_TIMES), case=CASES.get(r["trip"]), touched=TOUCHED.get(r["trip"]), sunday=SUNDAY.get(r["trip"], "unknown"))
         for r in DATA["routes"] if r["frm"] == "Prizren" and "13:00" <= r["dep"] <= "14:50"]
BY_ID = {t["id"]: t for t in TRIPS}
LOCK = threading.Lock()


for _t in TRIPS: _t["orig"] = dict(dep=_t["dep"], arr=_t["arr"], sched=list(_t["sched"]))


def fresh():
    for t in TRIPS: t.update(dep=t["orig"]["dep"], arr=t["orig"]["arr"], sched=list(t["orig"]["sched"]))   # undo demo time edits
    return dict(clock=dict(demo=True, at=13 * 60 + 38, real=time.time(), speed=0),
                runs={t["id"]: dict(started=None, ended=None, endsrc=None, off=False, pings=[], rpings=[], device=None) for t in TRIPS}, devices={}, did=0,
                riders={}, answers=[], feed=[], crowd=0, hidden={}, traffic=[0] * len(SEG), reports=[], rid=0,
                sharing=set(), rplans={}, timechecks={}, autolog=[], autokeys=set(), dismissed=set(), checks=set(), devlist=set(), contacted=set())


S = fresh()


def now():
    c = S["clock"]
    if not c["demo"]:
        lt = time.localtime()
        return lt.tm_hour * 60 + lt.tm_min + lt.tm_sec / 60
    return c["at"] + (time.time() - c["real"]) * c["speed"] / 60


def log(text):
    S["feed"].insert(0, dict(t=fmt(now()), text=text)); del S["feed"][40:]


def place(p):
    """Point on the route at share p (0..1)."""
    p = min(max(p, 0), 1)
    i = max(j for j in range(len(CUM) - 1) if CUM[j] <= p)
    f = (p - CUM[i]) / (CUM[i + 1] - CUM[i])
    return XY[i][0] + f * (XY[i + 1][0] - XY[i][0]), XY[i][1] + f * (XY[i + 1][1] - XY[i][1])


def progress(lat, lon):
    """Nearest point of the route: (share done, km off the route). Flat-earth is fine at this scale."""
    best = (0.0, 1e9)
    kx = 111.3 * math.cos(math.radians(lat))
    for i in range(len(XY) - 1):
        ax, ay = (XY[i][1] - lon) * kx, (XY[i][0] - lat) * 111.3
        bx, by = (XY[i + 1][1] - lon) * kx, (XY[i + 1][0] - lat) * 111.3
        dx, dy = bx - ax, by - ay
        f = min(max(-(ax * dx + ay * dy) / (dx * dx + dy * dy), 0), 1)
        d = math.hypot(ax + f * dx, ay + f * dy)
        if d < best[1]: best = (CUM[i] + f * (CUM[i + 1] - CUM[i]), d)
    return best


# shortcut: a waiting point that is not a timetable stop, position typed in by hand; replace with places riders save in the product
# the road between each pair of stops, for drawing only (OSRM over OpenStreetMap, fetched once on 14-12-2026); every 3rd point
ROAD = [seg[::3] + [seg[-1]] for seg in json.loads((D / "data" / "road.json").read_text())] if (D / "data" / "road.json").exists() else []
PLACES = {"mall": dict(name="Prishtina Mall", lat=42.5607, lon=21.1320)}
for _v in PLACES.values(): _v["share"] = progress(_v["lat"], _v["lon"])[0]
section = lambda share: min(max(k for k in range(len(SEG)) if CUM[k] <= share + 1e-9), len(SEG) - 1)


def sched_at(tr, share):
    """Timetable minute at any point of the route, by distance between its two stops."""
    j = section(max(share, 0)); f = (share - CUM[j]) / (CUM[j + 1] - CUM[j])
    return tr["sched"][j] + f * (tr["sched"][j + 1] - tr["sched"][j])


def share_at(tr, t):
    """Where the bus would be at minute t if it kept to the timetable."""
    s = tr["sched"]
    if t <= s[0]: return 0.0
    for j in range(len(SEG)):
        if t < s[j + 1]: return CUM[j] + (t - s[j]) / (s[j + 1] - s[j]) * (CUM[j + 1] - CUM[j])
    return 1.0


def where_of(v, last=False):
    """A rider's waiting point: a stop index, a place id, or {lat, lon} snapped to the route."""
    n = len(STOPS) if last else len(STOPS) - 1
    if isinstance(v, int) and not isinstance(v, bool):
        if not 0 <= v < n: raise ValueError("unknown stop")
        return dict(stop=v, share=CUM[v], name=STOPS[v][0], near=f"near {STOPS[v][0]}", place=False)
    if isinstance(v, str) and v in PLACES:
        pl = PLACES[v]; return dict(stop=section(pl["share"]), share=pl["share"], name=pl["name"], near=f"near {pl['name']}", place=True)
    if isinstance(v, dict):
        lat, lon = float(v["lat"]), float(v["lon"]); share, d = progress(lat, lon)
        if d > SNAP_KM: raise ValueError(f"You are more than {SNAP_KM} km from this route")
        i = next((i for i in range(n) if km((lat, lon), XY[i]) <= NEAR_KM), None)
        if i is not None: return where_of(i)
        pl = next((k for k, x in PLACES.items() if km((lat, lon), (x["lat"], x["lon"])) <= NEAR_KM), None)   # a stop between stations (the Mall), as on Travel's line details
        if pl: return where_of(pl)
        j = section(share); name = f"between {STOPS[j][0]} and {STOPS[j + 1][0]}"
        return dict(stop=j, share=share, name=name, near=name, place=True)
    raise ValueError("unknown where")


def at_stop(ps, xy, first=False):
    """The minute a bus was at a stop: the last (first, for arriving) of its pings near its closest one, so standing there and driving through
    both give the right minute, not the moment it crossed the edge of the NEAR_KM circle (a slow section made that up to a minute late)."""
    d = [(q["t"], km((q["lat"], q["lon"]), xy)) for q in ps]; d = [x for x in d if x[1] <= NEAR_KM]
    if not d: return None
    d0 = min(x for _, x in d); ok = [t for t, x in d if x <= d0 + MOVE_KM]
    return ok[0] if first else ok[-1]


def gps_left(r):
    """When the phone left each stop (arrived, for the last one), from its pings; None where it is not known."""
    out = []
    for i in range(len(XY)):
        inside = [p for p in r["pings"] if km((p["lat"], p["lon"]), XY[i]) <= NEAR_KM]
        out.append(at_stop(inside, XY[i], i == len(XY) - 1) if inside and (i == len(XY) - 1 or r["pings"][-1]["t"] > inside[-1]["t"]) else None)
    return out


def measures():
    """Every section a tracked bus drove today, and how much slower than its timetable it was."""
    out = []
    for tr in TRIPS:
        L = gps_left(S["runs"][tr["id"]])
        for j in range(len(SEG)):
            if L[j] is not None and L[j + 1] is not None:
                x = (L[j + 1] - L[j]) - (tr["sched"][j + 1] - tr["sched"][j])
                out.append(dict(section=j, t0=L[j], t1=L[j + 1], extra=max(0, round(x)), bus=f"{fmt(tr['dep'])} {tr['op']}"))
    return out


def active(t):
    return [r for r in S["reports"] if not r["ended"] and t - r["last"] <= REPORT_MIN]


def provider_extra(j):
    """Traffic provider's extra minutes for section j. In the product this is where the Google Routes (or similar) call goes,
    comparing traffic-aware and normal travel time between the section's two stops. Here: the value set by /api/traffic (simulated)."""
    return S["traffic"][j]


def sections(t, M):
    """Each section's extra minutes today: a bus that just drove it, else the larger of riders' reports and the traffic provider."""
    out = []
    for j in range(len(SEG)):
        m = max((x for x in M if x["section"] == j and t - x["t1"] <= MEASURE_MIN), key=lambda x: x["t1"], default=None)
        reps = [r for r in active(t) if r["section"] == j and r["kind"] in ROAD_MIN and len(r["yes"]) >= 2]
        top = max(reps, key=lambda r: ROAD_MIN[r["kind"]], default=None)
        rx, px = top and ROAD_MIN[top["kind"]] or 0, provider_extra(j)
        if m and m["extra"] >= 3: x, src, text = m["extra"], "bus", f"{m['extra']} min slower than usual, measured by the {m['bus']} bus"
        elif rx and rx >= px: x, src, text = rx, "riders", f"{len(top['yes'])} riders report " + ("a traffic jam" if top["kind"] == "jam" else "an accident or a blocked road")
        elif px: x, src, text = px, "provider", f"{px:g} min slower, traffic data (simulated)"
        else: x, src, text = 0, None, "No slowdown known"
        out.append(dict(**{"from": STOPS[j][0]}, to=STOPS[j + 1][0], extra=x, source=src, text=text))
    return out


def ahead(a, b, secs):
    """Extra minutes on the road between shares a and b, and why."""
    x, why = 0, []
    for j, s in enumerate(secs or []):
        c = s["extra"] * max(0, min(b, CUM[j + 1]) - max(a, CUM[j])) / (CUM[j + 1] - CUM[j])
        x += c
        if c >= 1: why.append(f"{round(c)} min slower between {s['from']} and {s['to']} ({SOURCE[s['source']]})")
    return x, "; ".join(why) or None


def standing(ps):
    """Minutes the device has stood within MOVE_KM of where it is now."""
    if not ps: return 0
    last, first = ps[-1], ps[-1]["t"]
    for q in reversed(ps):
        if km((q["lat"], q["lon"]), (last["lat"], last["lon"])) > MOVE_KM: break
        first = q["t"]
    return round(last["t"] - first)


def ingest(dv, tp, lat, lon):
    """One position from a bus device. Which departure it is, when it left and when it arrived are all worked out here."""
    prev = dv["pings"][-1] if dv["pings"] else None
    q = dict(t=tp, lat=lat, lon=lon); dv["pings"].append(q); del dv["pings"][:-1500]
    if dv["trip"]:
        r = S["runs"][dv["trip"]]; r["pings"].append(q); del r["pings"][:-1500]
        if km((lat, lon), XY[-1]) <= NEAR_KM and prev and km((prev["lat"], prev["lon"]), XY[-1]) <= NEAR_KM:   # two points at the last stop: arrived; the device is free again
            tr = BY_ID[dv["trip"]]; r["ended"] = at_stop([x for x in r["pings"] if x["t"] >= prev["t"] - 30], XY[-1], True); dv["trip"] = None
            log(f"{fmt(tr['dep'])} {tr['op']}: arrived in {STOPS[-1][0]} at {fmt(r['ended'])}")
        return
    if prev and km((prev["lat"], prev["lon"]), XY[0]) <= NEAR_KM < km((lat, lon), XY[0]) and progress(lat, lon)[1] <= OFF_KM:
        leave = at_stop([x for x in dv["pings"][:-1] if x["t"] >= prev["t"] - 30], XY[0])   # left the first stop along the route: match the operator's closest free departure
        match(dv, leave)


def candidates(op, leave):
    """This operator's free departures from the stop the phone just left, timetable time 10 min after to 30 min before it left.
    shortcut: every departure here starts at Prizren on one road, so the direction never tells two apart and the phone asks; compare the next stops when there are more routes."""
    return [tr for tr in TRIPS if tr["op"] == op and S["runs"][tr["id"]]["started"] is None and MATCH[0] <= leave - tr["dep"] <= MATCH[1]]


def bind(dv, tr, leave):
    S["runs"][tr["id"]].update(started=leave, device=dv["id"], off=False, pings=[x for x in dv["pings"] if x["t"] >= leave - 10])
    dv.update(trip=tr["id"], ask=None, nomatch=False)


def match(dv, leave):
    """One candidate: matched silently. None: shared, unmatched. Two or more: the phone asks once where the bus is going."""
    c = candidates(dv["op"], leave)
    if len(c) == 1: bind(dv, c[0], leave); log(f"{fmt(c[0]['dep'])} {dv['op']}: matched automatically, the bus device left {STOPS[0][0]} at {fmt(leave)}")
    elif c: dv.update(ask=[tr["id"] for tr in c], left=leave)
    else: dv.update(nomatch=True, left=leave); log(f"A bus device of {dv['op']} left {STOPS[0][0]} at {fmt(leave)} with no departure to match")


def rider_ping(rider, tr, tp, lat, lon):
    """A rider on board lends their phone's position. Only after "I am on it" and "share"; ignored off the route; ends at the last stop."""
    r = S["runs"][tr["id"]]
    if (rider, tr["id"]) not in S["sharing"]: raise ValueError("this rider is not sharing a position for this trip")
    if progress(lat, lon)[1] > OFF_KM: return            # not on this route: ignored, no harm done
    if not r["rpings"]: autolog(f"rgps{tr['id']}", tp, f"{fmt(tr['dep'])} {tr['op']}: no signal from the bus, a rider's phone on board is used as the bus position", "rider")
    r["rpings"].append(dict(t=tp, lat=lat, lon=lon)); del r["rpings"][:-1500]
    if km((lat, lon), XY[-1]) <= NEAR_KM:
        S["sharing"].discard((rider, tr["id"]))
        if not r["ended"] and not (r["pings"] and tp - r["pings"][-1]["t"] <= LIVE_MIN):
            r["ended"], r["endsrc"] = tp, "rider-gps"; log(f"{fmt(tr['dep'])} {tr['op']}: arrived in {STOPS[-1][0]} at {fmt(tp)} (a rider's phone)")


def autolog(key, at, text, kind, msg=None):
    """What the logic did by itself, once per key. msg: the operator message it would send (mock)."""
    if key in S["autokeys"]: return
    S["autokeys"].add(key); S["autolog"].append(dict(at=fmt(at), min=at, text=text, kind=kind, msg=msg))
    S["autolog"].sort(key=lambda x: -x["min"])


def demo_pos(pl, tr, tp):
    """Where a demo bus is at minute tp: parked, then each section in its timetable time plus demo traffic, maybe standing still or off the road."""
    e = tp - pl["go"]
    if e < 0: return XY[0][0], XY[0][1], False
    for j in range(len(SEG)):
        d, hold = tr["sched"][j + 1] - tr["sched"][j] + S["traffic"][j], 8 if pl["stall"] == j else 0
        if e < d + hold:
            f = e / d if e < d / 2 else .5 if e < d / 2 + hold else (e - hold) / d
            lat, lon = place(CUM[j] + f * (CUM[j + 1] - CUM[j]))
            if pl["offroute"] and j == 1 and .3 < f < .7:   # a detour: up to 3 km off the usual road, then back on it
                k, (a, b) = 3 * math.sin(math.pi * (f - .3) / .4), (XY[1], XY[2])
                dx, dy = (b[1] - a[1]) * math.cos(math.radians(a[0])), b[0] - a[0]; n = math.hypot(dx, dy)
                lat, lon = lat + k / 111.3 * dx / n, lon - k / 111.3 * dy / n / math.cos(math.radians(lat))
            return lat, lon, False
        e -= d + hold
    return XY[-1][0], XY[-1][1], e >= 1                 # one more point at the last stop, so the arrival is seen


def tick():
    """Demo devices: the server writes the positions a box in the bus would send, one every half minute of clock time, through the same door as real ones."""
    t = now()
    for dv in S["devices"].values():
        pl = dv.get("plan")
        while pl and not pl["done"] and pl["last"] + .5 <= t:
            pl["last"] += .5
            lat, lon, pl["done"] = demo_pos(pl, BY_ID[pl["trip"]], pl["last"])
            ingest(dv, pl["last"], round(lat, 5), round(lon, 5))
    for pl in S["rplans"].values():                     # demo riders on board sharing their phone's position
        tr = BY_ID[pl["trip"]]
        while not pl["done"] and pl["last"] + .5 <= t:
            pl["last"] += .5
            if pl["last"] < pl["go"]: continue
            if not pl["on"]: answer(pl["rider"], tr, where_of(0), "yes", pl["last"]); S["sharing"].add((pl["rider"], tr["id"])); pl["on"] = True
            if (pl["rider"], tr["id"]) not in S["sharing"]: pl["done"] = True; break
            lat, lon, pl["done"] = demo_pos(pl, tr, pl["last"])
            rider_ping(pl["rider"], tr, pl["last"], round(lat, 5), round(lon, 5))


def device_info(dv, t):
    ps = dv["pings"]; last = ps[-1] if ps else None
    out = dict(id=dv["id"], op=dv["op"], bus=dv.get("bus", ""), ask=dv.get("ask"), nomatch=dv.get("nomatch", False), trip=dv["trip"], waitTrip=None, demo="plan" in dv, lastSeenMin=None, where=None, moving=False, stoppedMin=0, offRoute=False)
    if not last: return out
    share, off = progress(last["lat"], last["lon"]); st = next((i for i in range(len(XY)) if km((last["lat"], last["lon"]), XY[i]) <= NEAR_KM), None)
    j = section(share); stood = standing(ps)
    where = dict(kind="station", stop=st, name=STOPS[st][0]) if st is not None else dict(kind="off", name="off the usual road") if off > OFF_KM \
        else dict(kind="road", section=j, frac=round((share - CUM[j]) / (CUM[j + 1] - CUM[j]), 3), name=f"between {STOPS[j][0]} and {STOPS[j + 1][0]}")
    return dict(out, lastSeenMin=round(t - last["t"]), where=where, moving=stood < 2, stoppedMin=stood, offRoute=off > OFF_KM, offKm=round(off, 1), lat=last["lat"], lon=last["lon"], share=share)


def devices_ctx(t):
    """Devices, which departure a parked bus is waiting for, and departures whose operator's bus is somewhere else."""
    devs = {k: device_info(dv, t) for k, dv in S["devices"].items()}
    fresh = [d for d in devs.values() if d["lastSeenMin"] is not None and d["lastSeenMin"] <= LIVE_MIN]
    due = lambda tr, a: S["runs"][tr["id"]]["started"] is None and tr["dep"] - a <= t <= tr["dep"] + MATCH[1]
    wait, notes = {}, {}
    for op in {d["op"] for d in fresh}:
        parked = [d for d in fresh if d["op"] == op and not d["trip"] and d["where"]["kind"] == "station" and d["where"]["stop"] == 0]
        for d, tr in zip(parked, sorted((tr for tr in TRIPS if tr["op"] == op and due(tr, 15)), key=lambda tr: tr["dep"])):
            wait[tr["id"]] = d; d["waitTrip"] = tr["id"]
        for tr in TRIPS:
            if tr["op"] == op and due(tr, 5) and tr["id"] not in wait and any(not (d["where"]["kind"] == "station" and d["where"]["stop"] == 0) for d in fresh if d["op"] == op):
                notes[tr["id"]] = ["The operator's bus is not at the station"]
    return dict(devs=devs, wait=wait, notes=notes)


def view(tr, t, secs=None, w=None, ctx=None):
    r = S["runs"][tr["id"]]; ctx = ctx or dict(devs={}, wait={}, notes={})
    wd, dl, rl = ctx["wait"].get(tr["id"]), r["pings"][-1] if r["pings"] else None, r["rpings"][-1] if r["rpings"] else None
    dev_live = bool(dl) and not r["ended"] and t - dl["t"] <= LIVE_MIN
    rid_live = not dev_live and bool(rl) and not r["ended"] and t - rl["t"] <= LIVE_MIN   # a rider's phone counts only while the bus device is silent
    mine = [a for a in S["answers"] if a["trip"] == tr["id"]]
    # truth order: the bus device, then a rider's phone on board, then riders' answers, then the timetable
    source = r["endsrc"] if r["ended"] else "device" if dev_live or wd else "rider-gps" if rid_live else "riders" if mine else "device" if dl else None
    stops = [dict(name=s[0], sched=fmt(m), schedMin=m, actual=None, src=None, yes=0, wait=0, no=0, other=0) for s, m in zip(STOPS, tr["sched"])]
    for st, a in zip(stops, gps_left(r)):               # the bus device: when it left each stop
        if a is not None: st["actual"], st["src"] = a, "gps"
    if source != "device":                              # without a device signal: a rider's phone, then riders' answers
        for st, a in zip(stops, gps_left(dict(pings=r["rpings"]))):
            if a is not None and st["actual"] is None: st["actual"], st["src"] = a, "rider-gps"
    for a in mine:                                      # riders: one answer per rider and stop, the latest wins
        st = stops[a["stop"]]
        st["yes" if a["a"] == "yes" else "other" if a["a"] == "other" else "no" if a["strong"] else "wait"] += 1   # another bus came: not "never", not "on board"
        if a["a"] == "yes" and source != "device" and st["src"] in (None, "riders"):
            st["actual"], st["src"] = min(st["actual"] or a["t"], a["t"]), "riders"
    known = [(i, st) for i, st in enumerate(stops) if st["actual"] is not None]
    late = int(known[-1][1]["actual"]) - int(known[-1][1]["schedMin"]) if known else None   # whole minutes, as shown
    live, pos = dev_live or rid_live, rl if rid_live else dl or rl
    pts = r["rpings"] if pos is rl else r["pings"]
    p, off = progress(pos["lat"], pos["lon"]) if pos else (None, None)
    def eta(share, m):
        """Expected time at a point not yet passed: from the bus's position and lateness (or the timetable), plus the slow road still ahead of it."""
        if live and p is not None and share > p: base, q, cond = t + sched_at(tr, share) - sched_at(tr, p), p, ""
        elif known and share > (q := max(CUM[known[-1][0]], share_at(tr, t - max(late, 0)))): base, cond = m + max(late, 0), ""   # riders saw it: assume it keeps its lateness
        elif not known and not pos and share > share_at(tr, t): base, q, cond = m, share_at(tr, t), ", if it left on time"
        else: return None, None
        x, why = ahead(q, share, secs)
        return (None, None) if cond and x < 1 else (fmt(base + x), why and why + cond)
    for i, st in enumerate(stops):
        st["late"] = None if st["actual"] is None else int(st["actual"]) - int(st["schedMin"])
        st["eta"], st["etaWhy"] = (None, None) if st["actual"] is not None else eta(CUM[i], st["schedMin"])
        st["actual"] = None if st["actual"] is None else fmt(st["actual"])
    spot = None
    if w and w["place"]:                                # a waiting point between two stops
        m = sched_at(tr, w["share"])
        passed = next((q["t"] for q in pts if progress(q["lat"], q["lon"])[0] >= w["share"]), None) if p is not None and p > w["share"] else None
        e, why = (None, None) if passed is not None else eta(w["share"], m)
        spot = dict(name=w["name"], share=w["share"], sched=fmt(m), schedMin=m, actual=passed and fmt(passed), src=passed and ("gps" if pts is r["pings"] else "rider-gps"),
                    late=passed and int(passed) - int(m), eta=e, etaWhy=why, yes=0, no=0, wait=0, place=True)
    yes, no, wait = (sum(st[k] for st in stops) for k in ("yes", "no", "wait"))
    first_yes = next((st for st in stops if st["yes"]), None)
    first_no = next((st for st in stops if st["no"]), None)
    notes, stood, held, conflict = list(ctx["notes"].get(tr["id"], [])), standing(pts), None, None
    if r["off"]: status, text = "off", "Not running today, says the operator"
    elif r["ended"]: status, text = "done", f"Arrived {fmt(r['ended'])}" + (f", {late} min late" if late and late > 2 else ", on time")
    elif live and off > OFF_KM: status, text = "live", f"Off the usual road, {off:.1f} km from it"; notes.append("Off the usual road")
    elif dev_live or (not wd and rid_live):
        i = max(j for j in range(len(CUM)) if CUM[j] <= p + 1e-9)
        here = km((pos["lat"], pos["lon"]), XY[i]) <= NEAR_KM
        text = f"At {STOPS[i][0]}" if here else f"Standing still for {stood} min between {STOPS[i][0]} and {STOPS[i + 1][0]}" if stood >= STAND_MIN \
            else f"Between {STOPS[i][0]} and {STOPS[min(i + 1, len(STOPS) - 1)][0]}"
        status, text = "live", text + (f" · {late} min late" if late and late > 2 else "")
    elif wd:                                            # the device wins over riders; if they disagree, staff get an alert
        if yes: conflict = f"{yes} rider{'s say they' if yes > 1 else ' says they'} got on at {first_yes['name']}"
        elif rid_live: conflict = "a rider on board is sharing a position that moves"
        if t < tr["dep"] + 10: status, text = "ready", f"The bus is at {STOPS[0][0]} station"   # evidence, not a verdict: riders are still asked
        else: held = round(t - tr["dep"]); status, text = "held", f"Has not left: the operator's bus is still at {STOPS[0][0]} station, {held} min after the timetable"
    elif yes: status, text = "seen", f"{yes} rider{'s' if yes > 1 else ''} got on at {first_yes['name']} at {first_yes['actual']}"
    elif dl:
        near = min(range(len(XY)), key=lambda i: km((dl["lat"], dl["lon"]), XY[i]))
        status, text = "lost", f"Last seen {round(t - dl['t'])} min ago near {STOPS[near][0]}"
    elif no >= 2: status, text = "missing", f"{no} riders at {first_no['name']}: it did not come"
    elif no or wait: status, text = "wait", f"{no + wait} rider{'s' if no + wait > 1 else ''} waiting, not there yet"
    elif t > tr["sched"][0] + STRONG_NO_MIN: status, text = "unknown", "No information"
    else: status, text = "sched", "Scheduled"
    # where the road still ahead of this bus starts (for colouring slow sections on its row); None once it is done or gone
    front = None if status in ("done", "off", "missing") else p if live else max(CUM[known[-1][0]] if known else 0, share_at(tr, t - max(late or 0, 0)))
    c, tc = tr["case"], [a for (rd, tid), a in S["timechecks"].items() if tid == tr["id"]]
    return dict(id=tr["id"], op=tr["op"], bk=tr["bk"], dep=fmt(tr["dep"]), arr=fmt(tr["arr"]), stops=stops, status=status, text=text, late=late, source=source,
                p=p, live=live, pings=len(r["pings"]), rpings=len(r["rpings"]), started=r["started"] is not None, ended=r["ended"] is not None, off=r["off"], heldMin=held,
                device=ctx["devs"].get(r["device"]) or wd, deviceId=r["device"], stoppedMin=stood if live else 0, offRoute=bool(live and off > OFF_KM),
                pos=pos and dict(lat=pos["lat"], lon=pos["lon"], ageS=max(0, round((t - pos["t"]) * 60)), by="device" if pos is dl else "rider-gps", live=live),
                yes=yes, no=no, wait=wait, answers=answer_counts(mine), endAt=r["ended"] and fmt(r["ended"]), hidden=tr["id"] in S["hidden"], hiddenAuto=S["hidden"].get(tr["id"], {}).get("auto", False),
                here=spot, conflict=conflict, front=None if front is None or front >= 1 else front,
                touchedDays=tr["touched"], sunday=tr["sunday"], stale=(tr["touched"] or 0) > STALE_DAYS, timeYes=min(sum(a == "yes" for a in tc), 1), timeNo=sum(a != "yes" for a in tc),
                notes=notes + [report_text(x) for x in active(t) if x["trip"] == tr["id"]],
                case=c and dict(stage=c["stage"], dates6=c["dates6"], no=c["no"], yes=c["yes"]))


def hide(tr, t, auto):
    name = f"{fmt(tr['dep'])} {tr['op']}"
    S["hidden"][tr["id"]] = dict(auto=auto, at=t)
    if auto: autolog(f"autohide{tr['id']}", t, f"{name}: hidden from riders by itself (we do not sell it, and riders reported it missing on {AUTO_AT} Sundays including today). Undo is on its row.", "hidden")
    else: log(f"{name}: hidden from riders on Sundays, approved by the Travel team (demo)")
    autolog(f"msghide{tr['id']}", t, f"{name}: the operator was told the departure is hidden and how to bring it back", "operator", MSG_HIDE.format(dep=fmt(tr["dep"])))


def auto(t, views):
    """What the logic does by itself (written to the automatic log) and the few things it leaves for one staff click (the inbox)."""
    inbox, fallback = [], {}                            # fallback: operator -> its departures riders had to confirm, when it has no bus device at all
    for v in views:
        tr, r = BY_ID[v["id"]], S["runs"][v["id"]]; name, s0, c, k = f"{v['dep']} {v['op']}", v["stops"][0], tr["case"], v["id"]
        if v["hidden"] and r["started"] is not None:    # a bus device shows it left: back on the page by itself
            del S["hidden"][k]; v["hidden"] = v["hiddenAuto"] = False; log(f"{name}: back on the page: the bus ran")
            autolog(f"back{k}{t:.1f}", t, f"{name}: back on the page: the bus ran (the bus device shows it left {STOPS[0][0]} at {s0['actual']})", "back")
        today = v["status"] in ("missing", "off") or v["status"] == "held" and v["heldMin"] > 30
        ran = v["status"] in ("live", "done", "seen", "lost") or r["started"] is not None
        if c and not v["hidden"] and not ran and c["dates6"] + today >= HIDE_AT:
            n = c["dates6"] + today
            if not tr["bk"] and n >= AUTO_AT and f"autohide{k}" not in S["autokeys"]: hide(tr, t, True); v["hidden"] = v["hiddenAuto"] = True
            else:
                why = {"missing": f"{v['no']} riders say it did not come", "off": "the operator says it does not run", "held": f"its bus is still at the station {v['heldMin']} min after the timetable"}.get(v["status"])
                inbox.append(dict(id=f"hide-{k}", kind="hide", trip=k, title=f"Stop showing the {name} bus to riders on Sundays", action="Approve: stop showing on Sundays", can=True, auto=False,
                                  why=f"Riders reported it did not come on {c['dates6']} of the last 6 Sundays" + (f", and today {why}" if today else "") + ". It comes back by itself the first Sunday a bus device shows it left."))
        elif c and not v["hidden"] and not ran and c["dates6"] == HIDE_AT - 1:   # not enough to hide: a person asks the operator (template, sent by Travel through Atlas or a call)
            done = k in S["contacted"]
            inbox.append(dict(id=f"contact-{k}", kind="contact", trip=k, op=v["op"], can=not done, auto=False, action="Contacted" if done else "Mark as contacted",
                              title=f"Ask {v['op']} if the {v['dep']} bus still runs on Sundays",
                              why=f"Riders reported it did not come on {c['dates6']} of the last 6 Sundays. Not enough to hide. Email template ready: copy it and send it through Atlas, or call.",
                              mail=dict(subject=f"Linja {v['dep']} {STOPS[0][0]} → {STOPS[-1][0]}: udhëtarët raportojnë se autobusi nuk erdhi",
                                        body=f"Përshëndetje {v['op']},\n\nUdhëtarët në Gjirafa Travel raportuan se autobusi {v['dep']} {STOPS[0][0]} → {STOPS[-1][0]} nuk erdhi në {c['dates6']} nga 6 të dielat e fundit.\n\nA qarkullon ende kjo nisje? Ju lutem na konfirmoni orarin, ose na tregoni nëse ka orar të ri ose nuk qarkullon më.\n\nFaleminderit,\nEkipi i Gjirafa Travel")))
        onboard = v["status"] == "seen" or v["source"] == "rider-gps" and not v["ended"]
        opdev = [dv for dv in S["devices"].values() if dv["op"] == v["op"]]   # a device that is plausibly THIS bus: matched to it, or the operator's only one, silent since before it left
        mine = [dv for dv in opdev if dv["id"] == r["device"]] or [dv for dv in opdev if len(opdev) == 1 and dv["trip"] in (None, k)
                                                                 and (not dv["pings"] or t - dv["pings"][-1]["t"] > LIVE_MIN and dv["pings"][-1]["t"] < tr["dep"])]
        if not mine and v["source"] in ("riders", "rider-gps"):   # no device to check: nothing for staff on this bus
            autolog(f"nodev{k}", t, f"{name}: no bus device on this bus, riders are the source today", "nodevice")
            if onboard: fallback.setdefault(v["op"], []).append(k)
        elif onboard or v["conflict"]:
            first = next((s for s in v["stops"] if s["yes"]), None)
            on = "A rider on board is sharing location" if v["source"] == "rider-gps" else first and f"{first['yes']} rider{'s' if first['yes'] > 1 else ''} got on at {first['name']} at {first['actual'] or ''}".strip()
            last = max((dv for dv in mine if dv["pings"]), key=lambda dv: dv["pings"][-1]["t"], default=None); seen = last and last["pings"][-1]["t"]
            w = last and device_info(last, t)["where"]; w = w and (f"at {w['name']} station" if w["kind"] == "station" else w["name"])
            dev = "The bus device has sent nothing yet." if last is None else f"The bus device last reported {round(t - seen)} min ago." if t - seen > LIVE_MIN \
                else f"The operator's bus device is sending, but it is {w}, not on this bus."
            checked = k in S["checks"]
            item = dict(trip=k, action="On the list for a check" if checked else "Mark the device for a check", can=not checked, auto=False)
            if v["conflict"]:
                inbox.append(dict(item, id=f"conflict-{k}", kind="conflict", title=f"The {name} bus: its device and riders disagree",
                                  why=f"The bus device is still at {STOPS[0][0]} station, but {v['conflict']}. The device is kept as the truth; operators sometimes swap buses, so the device may be in another bus."))
            else:
                inbox.append(dict(item, id=f"gps-{k}", kind="gps_off", title=f"No GPS from the {name} bus, riders are on board", why=f"{on}. {dev}"))
                autolog(f"msggps{k}", t, f"{name}: the operator was messaged that the bus device is not sending", "operator", MSG_GPS.format(dep=v["dep"]))
        if s0["src"] == "gps" and s0["late"] is not None:   # the bus device measured the real departure
            left = hm(s0["actual"])
            if abs(s0["late"]) < 5:
                autolog(f"timeok{k}{v['dep']}", left, f"{name}: time confirmed by GPS (left {s0['actual']})" + (f"; nobody had checked it for {v['touchedDays']} days" if v["stale"] else ""), "timeok")
            elif k in HISTORY:
                runs = [hm(x) for _, x in HISTORY[k]] + [left]; new = fmt(statistics.median_high(runs))
                inbox.append(dict(id=f"time-{k}", kind="time", trip=k, new=new, can=True, auto=False, action=f"Approve: change to {new}",
                                  title=f"Change {v['dep']} to {new} on Sundays ({len(runs)} of {len(runs)} Sundays measured)",
                                  why=f"The bus device measured it leaving at {', '.join(x for _, x in HISTORY[k])} on the last {len(HISTORY[k])} Sundays (simulated history) and at {s0['actual']} today."))
            else:
                autolog(f"late{k}", left, f"{name}: left {s0['late']} min late, measured by GPS. One Sunday is not a pattern: a new time is proposed after 4.", "measured")
        if c and ran and (s0["src"] == "gps" or v["yes"]):
            autolog(f"ran{k}", hm(s0["actual"]) if s0["src"] == "gps" else t, f"{name} ran today (" + ("the bus device" if s0["src"] == "gps" else f"{v['yes']} rider{'s' if v['yes'] > 1 else ''} on board") +
                    f"). Counts against its open case ({c['dates6']} of the last 6 Sundays reported).", "ran")
    for op, ks in fallback.items():                     # worth a decision only when it repeats: one item per operator, never per bus
        if len(ks) >= 2:
            done = op in S["devlist"]
            inbox.append(dict(id=f"op-{op}", kind="no_device", trip=ks[0], op=op, can=not done, auto=False, action="On the device list" if done else "Put this operator on the device list",
                              title=f"{op} runs without a bus device ({len(ks)} departures today on rider fallback)", why="Riders had to confirm these buses. A device would make it automatic."))
    for rider, me in S["riders"].items():               # riders are asked only where no device knows
        v = next(v for v in views if v["id"] == me["trip"])
        try: w = where_of(me["where"])
        except (ValueError, KeyError, TypeError): continue
        due = sched_at(BY_ID[v["id"]], w["share"])
        if v["source"] != "device" and not v["ended"] and t >= due - 2:
            autolog(f"ask{rider}{v['id']}", max(due - 2, 0), f"{v['dep']} {v['op']}: asked a rider at {w['name']} whether the bus came (no signal from the bus)", "asked")
        if v["stale"] and v["source"] != "device" and any(a["rider"] == rider and a["trip"] == v["id"] and a["a"] == "yes" for a in S["answers"]):
            autolog(f"askt{rider}{v['id']}", t, f"{v['dep']} {v['op']}: asked a rider on board whether {v['dep']} is still right (not checked for {v['touchedDays']} days)", "asked")
    for m in measures():
        if m["extra"] >= 3:
            autolog(f"m{m['section']}{m['t1']:.1f}", m["t1"], f"{STOPS[m['section']][0]} → {STOPS[m['section'] + 1][0]}: {m['extra']} min slower, measured by the {m['bus']} bus. Used for the buses behind it.", "traffic")
    inbox = [x for x in inbox if x["id"] not in S["dismissed"]]
    return sorted(inbox, key=lambda x: (not x["can"], BY_ID[x["trip"]]["dep"]))


def report_text(x):
    n, tr = x["w"]["near"], BY_ID.get(x["trip"])
    bus = tr and f"The {fmt(tr['dep'])} {tr['op']} bus"
    return dict(jam=f"Heavy traffic {n}", accident=f"Accident or road blocked {n}", detour=f"{bus} took another road {n}",
                nostop=f"{bus} passed {x['w']['name']} without stopping")[x["kind"]]


def state(rider, where=None):
    tick(); t = now(); M = measures(); secs = sections(t, M); err = w = None; ctx = devices_ctx(t)
    try: w = None if where is None else where_of(where)
    except (ValueError, KeyError, TypeError) as e: err = str(e)
    trips = [view(tr, t, secs, w, ctx) for tr in TRIPS]; inbox = auto(t, trips); me = S["riders"].get(rider)
    for v in trips:                                     # riders who said they take it and never answered: "no answer", never "did not come"
        v["noAnswer"] = sum(1 for rd, x in S["riders"].items() if x["trip"] == v["id"] and t > BY_ID[v["id"]]["sched"][x["stop"]] + STRONG_NO_MIN
                            and not any(a["rider"] == rd and a["trip"] == v["id"] for a in S["answers"]))
    me = me and dict(me, onBoard=sorted({a["trip"] for a in S["answers"] if a["rider"] == rider and a["a"] == "yes"}), sharing=sorted(k for rd, k in S["sharing"] if rd == rider),
                     timecheck={str(k): a for (rd, k), a in S["timechecks"].items() if rd == rider})
    return dict(now=fmt(t), nowMin=round(t, 2), clock=dict(demo=S["clock"]["demo"], speed=S["clock"]["speed"]),
                stops=[s[0] for s in STOPS], cum=CUM, trips=trips, inbox=inbox, autolog=[{k: v for k, v in x.items() if k != "min"} for x in S["autolog"]], feed=S["feed"][:14],
                me=me, strongNo=STRONG_NO_MIN, intentBefore=INTENT_BEFORE_MIN, intentAfter=INTENT_AFTER_MIN, sections=secs, whereErr=err, devices=list(ctx["devs"].values()),
                operators=sorted({tr["op"] for tr in TRIPS}),
                measures=[dict(**{"from": STOPS[m["section"]][0]}, to=STOPS[m["section"] + 1][0], t0=fmt(m["t0"]), t1=fmt(m["t1"]), extra=m["extra"], bus=m["bus"]) for m in M if m["extra"] >= 3],
                reports=[dict(id=x["id"], kind=x["kind"], at=fmt(x["t"]), where=x["w"]["name"], section=x["section"], share=x["w"]["share"], riders=len(x["yes"]), ageMin=round(t - x["t"]),
                              text=report_text(x), mine=x["rider"] == rider, voted=rider in x["yes"] | x["no"], trip=x["trip"]) for x in active(t)],
                geo=dict(stops=[dict(name=s[0], lat=s[1], lon=s[2]) for s in STOPS], places=[dict(id=k, **v) for k, v in PLACES.items()], road=ROAD))


def answer_counts(mine):
    """What riders said about how the bus went, for the staff board; lateMin is the average of the late riders who gave minutes."""
    k = [a.get("kind") for a in mine]; lm = [a["minutes"] for a in mine if a.get("kind") == "late" and a.get("minutes") is not None]
    return dict(on_time=k.count("on_time"), late=k.count("late"), other_bus=k.count("other_bus"), never=k.count("never"), lateMin=round(sum(lm) / len(lm)) if lm else None)


def answer(rider, tr, w, a, t, kind=None, minutes=None, other_trip=None):
    """An answer at a place between two stops counts like one at the stop before it; "too late to be late" is timed at the place.
    a is yes/no/other (the old logic); kind says more: on_time, late (minutes), other_bus (other_trip), never, or notyet. A plain yes is on_time, lateness worked out from the tap time."""
    stop = w["stop"]
    S["answers"][:] = [x for x in S["answers"] if not (x["rider"] == rider and x["trip"] == tr["id"] and x["stop"] == stop)]
    mins = t - sched_at(tr, w["share"])
    if kind is None: kind = "on_time" if a == "yes" else "never"; minutes = max(0, round(mins)) if a == "yes" else None   # a tap on "I am on it": lateness from the tap time
    S["answers"].append(dict(rider=rider, trip=tr["id"], stop=stop, a=a, t=t, strong=a == "no" and mins >= STRONG_NO_MIN, kind=kind, minutes=minutes, other_trip=other_trip))


def add_report(rider, kind, w, tr, t):
    if kind not in KINDS: raise ValueError("unknown kind of report")
    if kind in ("detour", "nostop") and not tr: raise ValueError("which bus?")
    S["rid"] += 1
    x = dict(id=S["rid"], rider=rider, kind=kind, w=w, section=section(w["share"]), trip=tr and tr["id"], t=t, last=t, yes={rider}, no=set(), ended=False)
    S["reports"].append(x); log(f"Road: {report_text(x)} (1 rider)")
    return x


def act(path, b):
    """Every change to the state. Raises ValueError on input that is not allowed."""
    t = now()
    if path == "/api/reset": S.clear(); S.update(fresh()); return
    if path == "/api/clock":
        c = S["clock"]; c["at"], c["real"] = now(), time.time()
        if "demo" in b: c["demo"] = bool(b["demo"])
        if "speed" in b: c["speed"] = min(max(float(b["speed"]), 0), 240)
        if "at" in b: c["at"] = float(hm(str(b["at"])))
        return
    if path == "/api/traffic":                          # demo: the traffic provider's answer for one section; demo-drive buses feel it too
        j, x = b.get("section"), float(b.get("extra"))
        if not isinstance(j, int) or isinstance(j, bool) or not 0 <= j < len(SEG) or not 0 <= x <= 60: raise ValueError("bad section or minutes")
        S["traffic"][j] = round(x); log(f"Traffic data (simulated): {STOPS[j][0]} → {STOPS[j + 1][0]} " + (f"+{round(x)} min" if x else "back to normal")); return
    if path == "/api/device":                           # one device = one bus of one operator; it only ever sends positions
        tr = BY_ID.get(b.get("trip")) if "trip" in b else None
        if "trip" in b and not tr: raise ValueError("unknown trip")
        op = tr["op"] if tr else b.get("operator")
        if op not in {tr["op"] for tr in TRIPS}: raise ValueError("unknown operator")
        S["did"] += 1; dv = dict(id=f"d{S['did']}", op=op, pings=[], trip=None, bus=str(b.get("bus", ""))[:20]); S["devices"][dv["id"]] = dv
        if tr:                                          # a phone on driver.html: the driver picked the departure, so it is bound now, not learnt at the station
            r = S["runs"][tr["id"]]; old = S["devices"].get(r["device"])
            if old and old is not dv: old["trip"] = None
            dv["trip"] = tr["id"]; r.update(device=dv["id"], off=False, started=r["started"] if r["started"] is not None else t)
            log(f"{fmt(tr['dep'])} {op}: a phone on the bus shares its position"); return dict(device=dv["id"])
        log(f"New bus device for {op}"); return dict(device=dv["id"])
    if path == "/api/ping":                             # from a bus device {device}, or from a rider on board who shares {rider, trip}
        lat, lon = float(b["lat"]), float(b["lon"])
        if not (-90 <= lat <= 90 and -180 <= lon <= 180): raise ValueError("ping not accepted")
        if "device" not in b:
            tr = BY_ID.get(b.get("trip"))
            if not tr: raise ValueError("unknown trip")
            tick(); rider_ping(str(b.get("rider", ""))[:40], tr, t, lat, lon); return
        dv = S["devices"].get(b.get("device"))
        if not dv: raise ValueError("unknown device")
        tick(); ingest(dv, t, lat, lon); return
    if path == "/api/match":                            # the driver's one tap: which departure this run is, or none
        dv = S["devices"].get(b.get("device"))
        if not dv: raise ValueError("unknown device")
        tr = BY_ID.get(b.get("trip")) if b.get("trip") is not None else None
        if b.get("trip") is not None and (not tr or tr["op"] != dv["op"]): raise ValueError("not a departure of this operator")
        leave = dv.get("left") or (S["runs"][dv["trip"]]["started"] if dv["trip"] else t)
        if dv["trip"]: S["runs"][dv["trip"]].update(started=None, device=None, pings=[]); dv["trip"] = None
        if tr: bind(dv, tr, leave); log(f"{fmt(tr['dep'])} {tr['op']}: the driver picked this departure")
        else: dv.update(ask=None, nomatch=True)
        return
    if path in ("/api/report", "/api/confirm"):
        rider = str(b.get("rider", ""))[:40]
        if not rider: raise ValueError("no rider")
        if path == "/api/report":
            tr = BY_ID.get(b["trip"]) if b.get("trip") is not None else None
            if b.get("trip") is not None and not tr: raise ValueError("unknown trip")
            add_report(rider, b.get("kind"), where_of(b.get("where"), last=True), tr, t); return
        x, still = next((x for x in active(t) if x["id"] == b.get("id")), None), b.get("still")
        if not x: raise ValueError("unknown or expired report")
        if not isinstance(still, bool): raise ValueError("still must be true or false")
        if rider == x["rider"]: raise ValueError("you cannot confirm your own report")
        if rider in x["yes"] | x["no"]: raise ValueError("you already answered")
        if still: x["yes"].add(rider); x["last"] = t; log(f"Road: {report_text(x)} ({len(x['yes'])} riders)")
        else:
            x["no"].add(rider)
            if len(x["no"]) >= 2: x["ended"] = True; log(f"Road: {report_text(x)}: gone, say 2 riders")
        return
    if path == "/api/decide":                           # the Travel team approves or puts off one inbox item (demo: only this demo's timetable changes)
        ok, iid = b.get("approve"), b.get("id")
        if not isinstance(ok, bool): raise ValueError("approve must be true or false")
        if not isinstance(iid, str): raise ValueError("unknown item")
        tick(); ctx = devices_ctx(t); x = next((x for x in auto(t, [view(tr, t, None, None, ctx) for tr in TRIPS]) if x["id"] == iid), None)
        tr = x and BY_ID[x["trip"]]
        if x and ok and x["can"]:
            if x["kind"] == "hide": hide(tr, t, False)
            elif x["kind"] == "time":
                d = hm(x["new"]) - tr["dep"]; tr.update(dep=tr["dep"] + d, arr=tr["arr"] + d, sched=[m + d for m in tr["sched"]])
                log(f"{fmt(tr['dep'] - d)} {tr['op']}: Sunday time changed to {x['new']}, approved by the Travel team (demo: only this demo's timetable)")
            elif x["kind"] == "contact": S["contacted"].add(tr["id"]); log(f"{fmt(tr['dep'])} {tr['op']}: operator contacted by the Travel team")
            elif x["kind"] == "no_device": S["devlist"].add(x["op"]); log(f"{x['op']}: put on the device list by the Travel team")
            else: S["checks"].add(tr["id"]); log(f"{fmt(tr['dep'])} {tr['op']}: bus device put on the list for a check")
        elif x and not ok: S["dismissed"].add(iid); log(f"{fmt(tr['dep'])} {tr['op']}: left for later by the Travel team")
        elif not ok and iid.startswith("hide-") and int(iid[5:]) in S["hidden"]:
            tr = BY_ID[int(iid[5:])]; del S["hidden"][tr["id"]]; S["dismissed"].add(iid); log(f"{fmt(tr['dep'])} {tr['op']}: shown to riders again (undo)")
        else: raise ValueError("nothing to decide for this item")
        return
    if path in ("/api/share", "/api/timecheck"):
        rider, tr = str(b.get("rider", ""))[:40], BY_ID.get(b.get("trip"))
        if not rider or not tr: raise ValueError("no rider or unknown trip")
        if not any(a["rider"] == rider and a["trip"] == tr["id"] and a["a"] == "yes" for a in S["answers"]): raise ValueError("only a rider who said \"I am on it\" can do this")
        name = f"{fmt(tr['dep'])} {tr['op']}"
        if path == "/api/share":
            on = b.get("on")
            if not isinstance(on, bool): raise ValueError("on must be true or false")
            (S["sharing"].add if on else S["sharing"].discard)((rider, tr["id"])); log(f"{name}: a rider on board " + ("shares their location" if on else "stopped sharing"))
        else:
            tick(); a, v = b.get("a"), view(tr, t, None, None, devices_ctx(t))
            if a not in ("yes", "earlier", "later"): raise ValueError("bad answer")
            if not v["stale"]: raise ValueError("this time was checked recently")
            if v["source"] == "device": raise ValueError("the bus device already confirms the time")
            S["timechecks"][(rider, tr["id"])] = a; log(f"{name}: a rider on board says the time is " + ("right" if a == "yes" else f"wrong, it left {a}"))
            if a != "yes": autolog(f"staleno{tr['id']}", t, f"{name}: a rider says the bus left {a} than {fmt(tr['dep'])}. The next {CHECKS} riders on board will be asked too.", "stale")
        return
    tr = BY_ID.get(b.get("trip"))
    if not tr: raise ValueError("unknown trip")
    r, name = S["runs"][tr["id"]], f"{fmt(tr['dep'])} {tr['op']}"
    if path == "/api/driver":                           # the one optional human input; nothing depends on it
        a = b.get("action")
        if a == "off": r["off"] = True; log(f"{name}: the operator says it does not run today")
        elif a == "undo" and r["off"]: r["off"] = False; log(f"{name}: the operator took back \"not running today\"")
        else: raise ValueError("unknown action")
    elif path == "/api/demo":                           # demo: a device parked at the first stop that drives this trip; the server learns it from the pings alone
        late, stall, offroute = float(b.get("late", 0)), b.get("stall"), bool(b.get("offroute", False))
        if not 0 <= late <= 60 or stall is not None and (not isinstance(stall, int) or isinstance(stall, bool) or not 0 <= stall < len(SEG)): raise ValueError("bad late or stall")
        if b.get("riderGps"):                           # demo: no device; a rider gets on at the first stop and shares their phone's position
            if r["device"] or any(d.get("plan", {}).get("trip") == tr["id"] for d in S["devices"].values()): raise ValueError("this bus has a device; a rider's phone is used only without one")
            if tr["id"] in S["rplans"]: raise ValueError("a demo rider is on this bus already")
            go = tr["dep"] + late; S["rplans"][tr["id"]] = dict(rider=f"rgps{tr['id']}", trip=tr["id"], go=go, stall=None, offroute=False, done=False, on=False, last=min(t, go) - .5)
            log(f"{name}: demo rider on board shares their location"); return
        dv = S["devices"].setdefault(f"demo{tr['id']}", dict(id=f"demo{tr['id']}", op=tr["op"], pings=[], trip=None))
        if dv["trip"]: raise ValueError("this demo bus is on the road already")
        go = tr["dep"] + late
        dv["plan"] = dict(trip=tr["id"], go=go, stall=stall, offroute=offroute, done=False, last=min(t, go - 3) - .5)
        log(f"{name}: demo bus device parked at {STOPS[0][0]}" + (f", will leave {late:g} min late" if late else ""))
        return dict(device=dv["id"])
    elif path == "/api/crowd" and "kind" in b:         # demo only: riders report the road ahead of this bus
        n, kind = min(max(int(b.get("n", 2)), 1), 20), b.get("kind")
        j = section(progress(r["pings"][-1]["lat"], r["pings"][-1]["lon"])[0] if r["pings"] else share_at(tr, t))
        w = dict(stop=j, share=(CUM[j] + CUM[j + 1]) / 2, name=f"between {STOPS[j][0]} and {STOPS[j + 1][0]}", near=f"between {STOPS[j][0]} and {STOPS[j + 1][0]}", place=True)
        S["crowd"] += 1; x = add_report(f"demo{S['crowd']}", kind, w, None if kind in ROAD_MIN else tr, t)
        for _ in range(n - 1): S["crowd"] += 1; x["yes"].add(f"demo{S['crowd']}")
    else:
        w = where_of(b.get("where", b.get("stop")))
        if path == "/api/intent":
            rider = str(b.get("rider", ""))[:40]
            if not rider: raise ValueError("no rider")
            if b.get("cancel") is True:                 # "I changed my mind"
                if S["riders"].get(rider, {}).get("trip") == tr["id"]: S["riders"].pop(rider); log(f"{name}: a rider is not taking it after all")
                return
            m = sched_at(tr, w["share"]); ps = r["pings"] or r["rpings"]; live = ps and t - ps[-1]["t"] <= LIVE_MIN
            gone = ps and progress(ps[-1]["lat"], ps[-1]["lon"])[0] > w["share"] + .01
            if t < m - INTENT_BEFORE_MIN or gone or (not live and t > m + INTENT_AFTER_MIN): raise ValueError("too early or too late to take this bus")
            S["riders"][rider] = dict(trip=tr["id"], stop=w["stop"], where=b.get("where", w["stop"]), before=round(m - t)); log(f"{name}: a rider plans to board at {w['name']}, {round(m - t)} min before")
        elif path == "/api/answer":
            rider, a, kind = str(b.get("rider", ""))[:40], b.get("a"), b.get("kind")
            if not rider: raise ValueError("bad answer")
            if kind is not None:
                if kind not in ANSWER_KINDS: raise ValueError("unknown kind of answer")
                mn, ot = b.get("minutes"), b.get("other_trip")
                if kind == "late" and mn is not None and (type(mn) is not int or not 0 <= mn <= 600): raise ValueError("bad minutes")
                if kind == "other_bus" and ot is not None:
                    o = BY_ID.get(ot) if type(ot) is int else None
                    if not o or o is tr or abs(o["sched"][w["stop"]] - tr["sched"][w["stop"]]) > OTHER_BUS_WINDOW: raise ValueError("not a departure from this stop within an hour")
                answer(rider, tr, w, ANSWER_KINDS[kind], t, kind, mn if kind == "late" else None, ot if kind == "other_bus" else None)
                log(f"{name}: rider at {w['name']} says " + dict(on_time="it came on time", late="it came late", other_bus="another bus came", never="it never came")[kind])
            else:
                if a not in ("yes", "notyet", "no"): raise ValueError("bad answer")
                answer(rider, tr, w, "no" if a == "notyet" else a, t, "notyet" if a == "notyet" else None)
                log(f"{name}: rider at {w['name']} says " + {"yes": "I am on it", "notyet": "not here yet", "no": "it never came"}[a])
        elif path == "/api/crowd":                      # demo only: several riders answer at once
            n, a = min(max(int(b.get("n", 3)), 1), 20), b.get("a")
            if a not in ("yes", "no"): raise ValueError("bad answer")
            tw = b.get("time")
            if tw is not None and (tw not in ("yes", "earlier", "later") or a != "yes"): raise ValueError("bad time answer")
            for _ in range(n):
                S["crowd"] += 1; answer(f"demo{S['crowd']}", tr, w, a, t)
                if tw: act("/api/timecheck", dict(rider=f"demo{S['crowd']}", trip=tr["id"], a=tw))
            log(f"{name}: {n} demo riders at {w['name']} say " + ("they got on" if a == "yes" else "it has not come"))
        else: raise ValueError("unknown path")


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(D), **k)
    def log_message(self, *a): pass
    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body))); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/api/state":
            q = parse_qs(u.query); wq = q.get("where", [""])[0][:60]
            wq = None if not wq else int(wq) if wq.isdigit() else dict(zip(("lat", "lon"), wq.split(",", 1))) if "," in wq else wq   # 2, mall or lat,lon
            with LOCK: return self.send_json(200, state(q.get("rider", [""])[0][:40], wq))
        if u.path == "/": self.path = "/rider.html"
        super().do_GET()
    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 4096: return self.send_json(413, dict(error="too large"))
        try:
            b = json.loads(self.rfile.read(n) or b"{}")
            if not isinstance(b, dict): raise ValueError("body must be an object")
            with LOCK: res = act(urlparse(self.path).path, b)
        except (ValueError, KeyError, TypeError) as e: return self.send_json(400, dict(error=str(e)))
        self.send_json(200, dict(ok=True, **(res or {})))


def selftest():
    """python3 server.py --test : drive one bus late, let riders answer, check what every stop says."""
    tr = TRIPS[2]; S.update(fresh()); c = S["clock"]
    def at(m): S["clock"].update(at=m, real=time.time())   # S["clock"] is replaced on every reset
    at(tr["dep"] - 5); act("/api/demo", dict(trip=tr["id"], late=8))
    at(tr["dep"] + 4); v = state("")["trips"][2]; assert v["status"] == "ready" and "at Prizren station" in v["text"], v["text"]
    at(tr["dep"] + 30); v = state("")["trips"][2]
    assert v["stops"][0]["actual"] == fmt(tr["dep"] + 8) and v["stops"][0]["late"] == 8 and v["late"] == 8, v["stops"][0]
    assert v["text"].startswith("Between") and v["stops"][-1]["eta"] and v["stops"][-1]["actual"] is None, v["text"]
    at(tr["arr"] + 9); v = state("")["trips"][2]; assert v["status"] == "done" and v["stops"][-1]["src"] == "gps", v["text"]
    t2 = TRIPS[3]; at(t2["dep"] + 3)                    # no phone on this one: riders only
    act("/api/answer", dict(rider="a", trip=t2["id"], stop=0, a="notyet")); v = state("")["trips"][3]; assert v["status"] == "wait", v["text"]
    at(t2["dep"] + 20); act("/api/answer", dict(rider="a", trip=t2["id"], stop=0, a="no")); act("/api/answer", dict(rider="b", trip=t2["id"], stop=0, a="no"))
    v = state("")["trips"][3]; assert v["status"] == "missing" and v["no"] == 2, v["text"]
    st = state(""); assert any("Mir Tours: left 8 min late, measured by GPS" in x["text"] for x in st["autolog"]), st["autolog"]   # one late run: logged, nobody asked
    for bad in (dict(id="hide-18904", approve=True), dict(id="hide-517", approve="yes"), dict(id=5, approve=True), dict(id="hide-x", approve=False)):
        try: act("/api/decide", bad); raise SystemExit(f"bad decide accepted: {bad}")
        except ValueError: pass
    assert any(x["id"] == "hide-517" and x["can"] for x in st["inbox"]), st["inbox"]   # 517: open case on 3 of 6 Sundays, and missing today
    act("/api/decide", dict(id="hide-517", approve=True)); st = state(""); assert st["trips"][3]["hidden"] and not any(x["id"] == "hide-517" for x in st["inbox"])
    assert any(x["msg"] and x["msg"].startswith("Nisja 13:45 Prizren–Prishtinë nuk shfaqet") for x in st["autolog"]), st["autolog"]
    act("/api/decide", dict(id="hide-517", approve=False)); assert not state("")["trips"][3]["hidden"]
    act("/api/crowd", dict(trip=t2["id"], stop=1, n=3, a="yes")); st = state(""); v = st["trips"][3]; assert v["status"] == "seen" and v["source"] == "riders" and v["stops"][1]["src"] == "riders", v["text"]
    assert not any(x["trip"] == 517 and x["kind"] in ("gps_off", "no_device") for x in st["inbox"]) and not any(x["msg"] == MSG_GPS.format(dep="13:45") for x in st["autolog"]), st["inbox"]
    assert [x["text"] for x in st["autolog"] if x["kind"] == "nodevice" and "Halimaj" in x["text"]] == ["13:45 Halimaj Reisen: no bus device on this bus, riders are the source today"], st["autolog"]
    act("/api/device", dict(operator="Halimaj Reisen"))   # the operator's only device, silent: plausibly this bus
    st = state(""); g = next(x for x in st["inbox"] if x["id"] == "gps-517"); assert g["kind"] == "gps_off" and "The bus device has sent nothing yet" in g["why"] and g["title"] == "No GPS from the 13:45 Halimaj Reisen bus, riders are on board", g
    assert any(x["msg"] == MSG_GPS.format(dep="13:45") for x in st["autolog"]), "no operator message"
    act("/api/decide", dict(id="gps-517", approve=True)); g = next(x for x in state("")["inbox"] if x["id"] == "gps-517"); assert not g["can"] and g["action"] == "On the list for a check", g
    for bad in (dict(trip=1, action="start"), dict(trip=tr["id"], action="x")):
        try: act("/api/driver", bad); raise SystemExit("bad input accepted")
        except ValueError: pass
    try: act("/api/ping", dict(device="nope", lat=42.2, lon=20.7)); raise SystemExit("unknown device accepted")
    except ValueError: pass
    t5 = TRIPS[5]; act("/api/driver", dict(trip=t5["id"], action="off")); assert state("")["trips"][5]["status"] == "off"
    act("/api/driver", dict(trip=t5["id"], action="undo")); assert state("")["trips"][5]["status"] != "off"
    try: act("/api/driver", dict(trip=t5["id"], action="undo")); raise SystemExit("undo with nothing to undo accepted")
    except ValueError: pass
    assert any("13:45 Halimaj Reisen ran today (3 riders on board)" in x["text"] for x in state("")["autolog"])
    t4 = TRIPS[4]; at(t4["dep"] - 5); act("/api/demo", dict(trip=t4["id"], late=9)); at(t4["dep"] + 30); L = [x["text"] for x in state("")["autolog"]]
    assert any("14:05 Sharri: left 9 min late, measured by GPS" in x for x in L) and any("14:05 Sharri ran today (the bus device)" in x for x in L), L
    act("/api/reset", {}); assert not any(v["hidden"] for v in state("")["trips"]), "reset kept a decision"
    r0 = next(r for r in DATA["routes"] if r["trip"] == TRIPS[0]["id"]); base = sched(r0, {})
    s2 = sched(r0, {(r0["trip"], STOPS[2][0]): hm("14:00")}); assert s2[2] == 840 and s2[:2] + s2[3:] == base[:2] + base[3:], s2
    # traffic: a demo bus drives through +12 min on Shtime -> Lipjan and measures it; a later bus without a phone gets it in its times
    S.update(fresh()); tr = TRIPS[2]; later = TRIPS[6]; at(tr["dep"] - 5)
    act("/api/traffic", dict(section=2, extra=12)); act("/api/demo", dict(trip=tr["id"], late=0)); at(tr["sched"][3] + 15)
    st = state(""); sec = st["sections"][2]; assert sec["source"] == "bus" and 10 <= sec["extra"] <= 14 and "Mir Tours" in sec["text"], sec
    v = st["trips"][6]; assert v["status"] in ("sched", "unknown") and not v["pings"], v["text"]
    for i in (3, 4): assert v["stops"][i]["eta"] == fmt(later["sched"][i] + sec["extra"]) and "bus ahead" in v["stops"][i]["etaWhy"] and "if it left on time" in v["stops"][i]["etaWhy"], v["stops"][i]
    # road reports: one rider changes nothing, a second one does, two "not anymore" end it
    S.update(fresh()); at(13 * 60); t3 = TRIPS[3]
    act("/api/report", dict(rider="r1", kind="jam", where=2)); st = state(""); rid = st["reports"][0]["id"]
    assert st["sections"][2]["extra"] == 0 and st["trips"][3]["stops"][3]["eta"] is None, st["sections"][2]
    for bad in (dict(rider="r1", id=rid, still=True), dict(rider="r9", id=999, still=True), dict(rider="r9", id=rid, still="yes")):
        try: act("/api/confirm", bad); raise SystemExit(f"bad confirm accepted: {bad}")
        except ValueError: pass
    act("/api/confirm", dict(rider="r2", id=rid, still=True)); st = state("")
    assert st["sections"][2]["extra"] == 10 and st["sections"][2]["source"] == "riders", st["sections"][2]
    assert st["trips"][3]["stops"][3]["eta"] == fmt(t3["sched"][3] + 10), st["trips"][3]["stops"][3]
    try: act("/api/confirm", dict(rider="r2", id=rid, still=True)); raise SystemExit("double confirm accepted")
    except ValueError: pass
    act("/api/confirm", dict(rider="r3", id=rid, still=False)); assert state("")["reports"], "one 'not anymore' ended it"
    act("/api/confirm", dict(rider="r4", id=rid, still=False)); st = state(""); assert not st["reports"] and st["sections"][2]["extra"] == 0, st["reports"]
    for bad in (dict(rider="r1", kind="party", where=2), dict(rider="r1", kind="detour", where=2), dict(rider="", kind="jam", where=2),
                dict(rider="r1", kind="jam", where=9), dict(rider="r1", kind="jam", where=dict(lat=42.0, lon=22.0)), dict(rider="r1", kind="nostop", where=1, trip=1)):
        try: act("/api/report", bad); raise SystemExit(f"bad report accepted: {bad}")
        except ValueError: pass
    act("/api/report", dict(rider="r1", kind="nostop", where=1, trip=t3["id"])); st = state("")
    assert st["trips"][3]["notes"] == ["The 13:45 Halimaj Reisen bus passed Suharekë without stopping"], st["trips"][3]["notes"]
    # waiting at Prishtina Mall: a time between Lipjan's and Prishtinë's, asked there, a "yes" there counts for the trip
    v = state("m", "mall")["trips"][3]["here"]; assert t3["sched"][3] < v["schedMin"] < t3["sched"][4] and v["name"] == "Prishtina Mall", v
    at(v["schedMin"] - 10); act("/api/intent", dict(rider="m", trip=t3["id"], where="mall")); assert state("m")["me"]["where"] == "mall"
    at(v["schedMin"] + 3); act("/api/answer", dict(rider="m", trip=t3["id"], where="mall", a="notyet")); assert state("")["trips"][3]["status"] == "wait"
    act("/api/answer", dict(rider="m", trip=t3["id"], where="mall", a="yes")); assert state("")["trips"][3]["status"] == "seen"
    for bad in (dict(lat=42.0, lon=22.0), "nowhere", 4, True):
        try: act("/api/intent", dict(rider="m", trip=t3["id"], where=bad)); raise SystemExit(f"bad where accepted: {bad}")
        except ValueError: pass
    # devices: only positions; the server works out ready -> held -> live -> done and which departure it was
    S.update(fresh()); t3 = BY_ID[517]
    def ping(dev, m, share): at(m); act("/api/ping", dict(device=dev, lat=place(share)[0], lon=place(share)[1]))
    d = act("/api/device", dict(operator=t3["op"]))["device"]
    for m in (13 * 60 + 40, 13 * 60 + 44): ping(d, m, 0)
    v = state("")["trips"][3]; assert v["status"] == "ready" and v["device"]["id"] == d, v["text"]
    for m in range(13 * 60 + 50, 13 * 60 + 57): ping(d, m, 0)
    st = state(""); v = st["trips"][3]; assert v["status"] == "held" and v["heldMin"] == 11 and "still at Prizren station" in v["text"], v["text"]
    assert any(x["id"] == "hide-517" and "and today" not in x["why"] for x in st["inbox"]), st["inbox"]   # held 11 min is not yet a missed Sunday
    act("/api/intent", dict(rider="h", trip=517, stop=0)); act("/api/answer", dict(rider="h", trip=517, stop=0, a="notyet")); assert state("")["trips"][3]["status"] == "held"
    ping(d, 13 * 60 + 57, 0); ping(d, 13 * 60 + 58, 0); ping(d, 13 * 60 + 59, .02)
    v = state("")["trips"][3]; assert v["status"] == "live" and v["stops"][0]["actual"] == "13:58" and v["late"] == 13 and v["deviceId"] == d, (v["status"], v["stops"][0])
    for k, share in enumerate([.1, .2, CUM[1], .35, .5, CUM[2], .65, CUM[3], .85, .95, 1, 1]): ping(d, 14 * 60 + 5 + 8 * k, share)
    st = state(""); v = st["trips"][3]; assert v["status"] == "done" and all(x["src"] == "gps" for x in v["stops"]), [x["actual"] for x in v["stops"]]
    assert next(x for x in st["devices"] if x["id"] == d)["trip"] is None, "device not freed"
    b3, b2 = (act("/api/device", dict(operator="Bres Turs"))["device"] for _ in range(2))   # one operator, two departures: matched by time
    for m, sh in ((13 * 60 + 1, 0), (13 * 60 + 3, 0), (13 * 60 + 4, .02)): ping(b3, m, sh)
    for m, sh in ((14 * 60 + 28, 0), (14 * 60 + 30, 0), (14 * 60 + 31, .02)): ping(b2, m, sh)
    assert S["runs"][18904]["device"] == b3 and S["runs"][1133]["device"] == b2, (S["runs"][18904]["device"], S["runs"][1133]["device"])
    s4 = BY_ID[1797]; dv4 = act("/api/device", dict(operator=s4["op"]))["device"]; ping(dv4, s4["dep"] + 1, CUM[2])   # Sharri's bus is in Shtime at departure time
    v = state("")["trips"][4]; assert "The operator's bus is not at the station" in v["notes"] and v["status"] in ("sched", "unknown"), (v["status"], v["notes"])
    t6 = TRIPS[2]; S.update(fresh()); at(t6["dep"] - 5); act("/api/demo", dict(trip=t6["id"], late=0, stall=1))   # stands still 8 min mid-section
    d0, d1 = t6["sched"][1] - t6["sched"][0], t6["sched"][2] - t6["sched"][1]; at(t6["dep"] + d0 + d1 / 2 + 6)
    v = state("")["trips"][2]; assert v["status"] == "live" and v["stoppedMin"] >= 5 and "Standing still for" in v["text"], v["text"]
    t7 = TRIPS[6]; act("/api/demo", dict(trip=t7["id"], late=0, offroute=True)); d0, d1 = t7["sched"][1] - t7["sched"][0], t7["sched"][2] - t7["sched"][1]
    at(t7["dep"] + d0 + d1 / 2); v = state("")["trips"][6]; assert v["offRoute"] and "Off the usual road" in v["notes"], (v["text"], v["notes"])
    for path, bad in (("/api/device", dict(operator="Nobody")), ("/api/demo", dict(trip=517, stall=7)), ("/api/demo", dict(trip=517, late=99)), ("/api/driver", dict(trip=517, action="start"))):
        try: act(path, bad); raise SystemExit(f"bad input accepted: {path} {bad}")
        except ValueError: pass
    # round 5: a rider's phone is the bus position while the bus sends nothing; the device takes over when it comes
    S.update(fresh()); at(13 * 60 + 2); act("/api/intent", dict(rider="g", trip=18904, stop=0))
    for path, bad in (("/api/share", dict(rider="g", trip=18904, on=True)), ("/api/ping", dict(rider="g", trip=18904, lat=XY[0][0], lon=XY[0][1]))):
        try: act(path, bad); raise SystemExit(f"accepted before 'I am on it': {path}")
        except ValueError: pass
    act("/api/answer", dict(rider="g", trip=18904, stop=0, a="yes"))
    try: act("/api/share", dict(rider="g", trip=18904, on="yes")); raise SystemExit("bad share value accepted")
    except ValueError: pass
    act("/api/share", dict(rider="g", trip=18904, on=True))
    def rp(m, share, side=0): at(m); la, lo = place(share); act("/api/ping", dict(rider="g", trip=18904, lat=la + side, lon=lo))
    rp(13 * 60 + 3, 0); rp(13 * 60 + 6, .05); st = state(""); v = st["trips"][0]
    assert v["status"] == "live" and v["source"] == "rider-gps" and v["pos"]["by"] == "rider-gps", (v["status"], v["source"])
    assert not any(x["trip"] == 18904 for x in st["inbox"]) and any(x["text"] == "13:00 Bres Turs: no bus device on this bus, riders are the source today" for x in st["autolog"]), st["inbox"]
    assert any("a rider's phone on board is used as the bus position" in x["text"] for x in st["autolog"])
    n = v["rpings"]; rp(13 * 60 + 7, .06, side=.05); assert state("")["trips"][0]["rpings"] == n, "an off-route rider ping was used"   # about 5 km off the road
    d = act("/api/device", dict(operator="Bres Turs"))["device"]; ping(d, 13 * 60 + 8, 0); ping(d, 13 * 60 + 9, 0)
    st = state(""); v = st["trips"][0]; assert v["source"] == "device" and v["status"] == "ready" and v["conflict"], (v["status"], v["conflict"])   # device at the station, a rider says on board
    assert any(x["id"] == "conflict-18904" for x in st["inbox"]), st["inbox"]
    ping(d, 13 * 60 + 10, .02); rp(13 * 60 + 10, .07); v = state("")["trips"][0]
    assert v["source"] == "device" and v["status"] == "live" and v["pos"]["by"] == "device" and v["stops"][0]["src"] == "gps", (v["source"], v["stops"][0])
    S.update(fresh()); at(14 * 60 + 30); act("/api/crowd", dict(trip=18904, stop=0, n=2, a="yes")); assert not [x for x in state("")["inbox"] if x["kind"] not in ("hide", "contact")]   # one Bres Turs bus on riders: nothing to decide
    act("/api/crowd", dict(trip=1133, stop=0, n=1, a="yes")); st = state(""); ops = [x for x in st["inbox"] if x["kind"] == "no_device"]
    assert len([x for x in st["inbox"] if x["kind"] not in ("hide", "contact")]) == 1 and len(ops) == 1 and ops[0]["title"] == "Bres Turs runs without a bus device (2 departures today on rider fallback)", st["inbox"]
    act("/api/decide", dict(id="op-Bres Turs", approve=True)); x = next(x for x in state("")["inbox"] if x["kind"] == "no_device"); assert not x["can"] and x["action"] == "On the device list", x
    S.update(fresh()); at(13 * 60 + 2); act("/api/crowd", dict(trip=18904, stop=0, n=3, a="yes")); at(14 * 60 + 18); act("/api/demo", dict(trip=1133, late=0))
    at(14 * 60 + 22); st = state("")   # a Bres Turs device parked for the 14:25 is another bus, not the 13:00 with riders on board
    assert S["devices"]["demo1133"]["pings"] and not any(x["kind"] == "gps_off" for x in st["inbox"]), st["inbox"]
    assert any(x["text"] == "13:00 Bres Turs: no bus device on this bus, riders are the source today" for x in st["autolog"]), st["autolog"]
    # stale times: only 2735 (not checked for 367 days) gets the question, and only without a device
    act("/api/answer", dict(rider="s", trip=2735, stop=0, a="yes"))
    try: act("/api/timecheck", dict(rider="s", trip=2735, a="sooner")); raise SystemExit("bad time answer accepted")
    except ValueError: pass
    act("/api/timecheck", dict(rider="s", trip=2735, a="later")); st = state(""); v = st["trips"][1]
    assert v["stale"] and v["touchedDays"] == 367 and v["timeNo"] == 1 and not any(x["stale"] for x in st["trips"] if x["id"] != 2735), v
    assert any("The next 3 riders on board will be asked too" in x["text"] for x in st["autolog"]) and not any(x["trip"] == 2735 for x in st["inbox"])   # a wrong time goes to the log, not the inbox
    act("/api/answer", dict(rider="s", trip=1066, stop=0, a="yes"))
    try: act("/api/timecheck", dict(rider="s", trip=1066, a="yes")); raise SystemExit("time question on a recently checked trip")
    except ValueError: pass
    S.update(fresh()); at(12 * 60 + 55); act("/api/demo", dict(trip=2735, late=0)); at(13 * 60 + 10); act("/api/answer", dict(rider="s", trip=2735, stop=0, a="yes"))
    try: act("/api/timecheck", dict(rider="s", trip=2735, a="yes")); raise SystemExit("time question on a device-tracked trip")
    except ValueError: pass
    assert any("Arbëria Turist: time confirmed by GPS (left 13:00); nobody had checked it for 367 days" in x["text"] for x in state("")["autolog"])
    # hiding by itself: a trip we do not sell, reported on 3 Sundays and missing today; back on the page when a device shows it left
    S.update(fresh()); e = BY_ID[12724]; e["case"] = dict(stage="hide", dates6=3, no=4, yes=0)   # test only: no real unsold trip has an open case
    try:
        at(e["dep"] + 20); act("/api/crowd", dict(trip=12724, stop=0, n=2, a="no")); st = state(""); v = next(v for v in st["trips"] if v["id"] == 12724)
        assert v["hidden"] and v["hiddenAuto"] and not any(x["trip"] == 12724 for x in st["inbox"]), (v["status"], st["inbox"])
        assert any("hidden from riders by itself" in x["text"] for x in st["autolog"]) and any(x["msg"] and "14:50" in x["msg"] for x in st["autolog"])
        act("/api/demo", dict(trip=12724, late=25)); at(e["dep"] + 28); st = state(""); v = next(v for v in st["trips"] if v["id"] == 12724)
        assert not v["hidden"] and any("back on the page: the bus ran" in x["text"] for x in st["autolog"]), (v["status"], v["hidden"])
    finally: e["case"] = None
    # a time edit: three simulated Sundays plus today's late device run on 517; approving it moves every stop
    S.update(fresh()); t3 = BY_ID[517]; old = list(t3["sched"]); at(t3["dep"] - 5); act("/api/demo", dict(trip=517, late=9)); at(t3["dep"] + 20)
    x = next(x for x in state("")["inbox"] if x["id"] == "time-517"); assert x["title"] == "Change 13:45 to 13:54 on Sundays (4 of 4 Sundays measured)" and x["action"] == "Approve: change to 13:54", x
    act("/api/decide", dict(id="time-517", approve=True)); assert t3["dep"] == hm("13:54") and t3["sched"] == [m + 9 for m in old], t3["sched"]
    st = state(""); v = st["trips"][3]; assert v["dep"] == "13:54" and v["late"] == 0 and not any(x["id"] == "time-517" for x in st["inbox"]), (v["dep"], v["late"])
    act("/api/reset", {}); assert t3["dep"] == hm("13:45") and t3["sched"] == old, "reset kept a time edit"
    if STOP_TIMES: assert fmt(BY_ID[517]["sched"][1]) == "14:33", fmt(BY_ID[517]["sched"][1])   # the site's own time at Suharekë (data/live-stops.tsv)
    at(13 * 60 + 20); act("/api/demo", dict(trip=18904, riderGps=True)); v = state("")["trips"][0]   # demo: a rider on board shares, the bus has no device
    assert v["source"] == "rider-gps" and v["live"] and v["yes"] == 1 and v["stops"][0]["src"] == "rider-gps", (v["source"], v["stops"][0])
    act("/api/demo", dict(trip=1066, late=0))
    try: act("/api/demo", dict(trip=1066, riderGps=True)); raise SystemExit("rider phone demo on a bus with a device accepted")
    except ValueError: pass
    # how the bus went: kinds stored, old yes/no still work, never counts as "did not come", another bus does not, bad input refused
    S.update(fresh()); s4 = BY_ID[1797]; at(s4["sched"][1] + 20)
    def ans(rd, **k): act("/api/answer", dict(rider=rd, trip=1797, stop=1, **k)); return [x for x in S["answers"] if x["rider"] == rd][-1]
    assert (ans("k1", a="yes")["kind"], ans("k2", a="no")["kind"], ans("k3", kind="on_time")["a"], ans("k4", kind="never")["a"]) == ("on_time", "never", "yes", "no")
    x = ans("k5", kind="late", minutes=15); assert (x["kind"], x["minutes"], x["a"]) == ("late", 15, "yes") and ans("k6", kind="late")["minutes"] is None
    assert ans("k7", kind="other_bus", other_trip=517)["other_trip"] == 517 and ans("k8", kind="other_bus")["other_trip"] is None
    assert ans("k9", a="yes")["minutes"] == 20, "tap time minus timetable time"
    v = state("")["trips"][4]; assert v["no"] == 2 and v["stops"][1]["other"] == 2, v["stops"][1]   # never counts as "did not come" (the old no); another bus does not
    assert v["answers"] == dict(on_time=3, late=2, other_bus=2, never=2, lateMin=15), v["answers"]
    S.update(fresh()); at(s4["sched"][1] + 20); ans("o1", kind="other_bus"); v = state("")["trips"][4]; assert v["no"] == 0 and v["status"] != "missing" and v["stops"][1]["other"] == 1   # another bus is not "never came"
    for bad in (dict(kind="maybe"), dict(kind="late", minutes="5"), dict(kind="late", minutes=-1), dict(kind="late", minutes=True), dict(kind="other_bus", other_trip=999999), dict(kind="other_bus", other_trip=1797), dict(kind="other_bus", other_trip="517"), dict(a="maybe")):
        try: act("/api/answer", dict(rider="bad", trip=1797, stop=1, **bad)); raise SystemExit(f"bad answer accepted: {bad}")
        except ValueError: pass
    far = next(t for t in TRIPS if abs(t["sched"][1] - s4["sched"][1]) > OTHER_BUS_WINDOW)
    try: act("/api/answer", dict(rider="bad", trip=1797, stop=1, kind="other_bus", other_trip=far["id"])); raise SystemExit("another bus over an hour away accepted")
    except ValueError: pass
    S.update(fresh()); s4 = BY_ID[1797]; at(s4["sched"][1] - 10); act("/api/intent", dict(rider="quiet", trip=1797, stop=1)); at(s4["sched"][1] + 180)
    v = state("")["trips"][4]; assert v["noAnswer"] == 1 and v["no"] == 0 and v["status"] != "missing", (v["status"], v["no"])   # silence is not "did not come"
    S.update(fresh()); at(12 * 60)
    try: act("/api/intent", dict(rider="e", trip=517, stop=1)); raise SystemExit("intent hours before the bus accepted")
    except ValueError: pass
    at(14 * 60); d = act("/api/device", dict(trip=517))["device"]; act("/api/ping", dict(device=d, lat=place(.3)[0], lon=place(.3)[1]))   # a phone on driver.html
    v = state("")["trips"][3]; assert v["pos"] and v["pos"]["live"] and v["deviceId"] == d, v.get("pos")
    act("/api/ping", dict(device=d, lat=42.0, lon=22.0)); assert next(x for x in state("")["devices"] if x["id"] == d)["offKm"] > 2
    act("/api/reset", {})
    # matching a phone that leaves the station: one candidate, none, two (made-up departure) resolved by the driver's answer
    def leave_at(op, m):
        d = act("/api/device", dict(operator=op))["device"]; ping(d, m - 2, 0); ping(d, m - 1, 0); ping(d, m, .02); return d
    S.update(fresh()); d = leave_at("Halimaj Reisen", 13 * 60 + 50); assert S["devices"][d]["trip"] == 517, S["devices"][d]
    S.update(fresh()); d = leave_at("Halimaj Reisen", 11 * 60); dv = S["devices"][d]; assert dv["trip"] is None and dv["nomatch"] and not dv.get("ask"), dv
    fake = dict(BY_ID[517], id=9999, dep=13 * 60 + 50, orig=BY_ID[517]["orig"]); TRIPS.append(fake); BY_ID[9999] = fake
    try:
        S.update(fresh()); d = leave_at("Halimaj Reisen", 13 * 60 + 52); dv = S["devices"][d]; assert dv["trip"] is None and sorted(dv["ask"]) == [517, 9999], dv
        try: act("/api/match", dict(device=d, trip=18904)); raise SystemExit("another operator's departure accepted")
        except ValueError: pass
        act("/api/match", dict(device=d, trip=9999)); assert dv["trip"] == 9999 and not dv["ask"] and S["runs"][9999]["started"] == 13 * 60 + 52 - 1, (dv, S["runs"][9999])
        act("/api/match", dict(device=d, trip=None)); assert dv["trip"] is None and dv["nomatch"] and S["runs"][9999]["device"] is None
    finally: TRIPS.remove(fake); del BY_ID[9999]
    act("/api/reset", {})
    print("ok: matching (one, none, two asked), late bus tracked stop by stop, riders-only bus goes waiting -> missing -> seen, inbox: hide approve/undo, gps_off alert and check, 'ran today' and late runs logged, driver undo, real stop times, traffic measured by the bus ahead and used for the bus behind, road reports need two riders and end on two 'not anymore', waiting at Prishtina Mall, bus devices: ready -> held (rider still asked) -> live 13 min late -> done, matched by time without a trip id, standing still, off the usual road, rider phone as tracker (device takes over, off-route ignored), conflict alert, stale-time question only on 2735 and only without a device, hidden by itself and back after a device run, time edit approved shifts every stop, bad input refused")


if __name__ == "__main__":
    if "--test" in sys.argv: selftest(); raise SystemExit
    host = "0.0.0.0" if "--lan" in sys.argv else "127.0.0.1"
    port = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else 8770
    srv, scheme = ThreadingHTTPServer((host, port), H), "http"
    if "--https" in sys.argv:                           # phones give a page their location only over https
        import ssl, shutil, subprocess
        cd = D / ".cert"; cert, key = cd / "cert.pem", cd / "key.pem"
        if not (cert.exists() and key.exists()):
            if not shutil.which("openssl"): raise SystemExit("--https needs the openssl command line to make a certificate; install openssl or run without --https")
            cd.mkdir(exist_ok=True)
            subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "30", "-subj", "/CN=trip-check.local", "-keyout", str(key), "-out", str(cert)], check=True, capture_output=True)
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(cert, key); srv.socket = ctx.wrap_socket(srv.socket, server_side=True); scheme = "https"
    print(f"Trip Check live on {scheme}://{host}:{port}/rider.html  ({len(TRIPS)} Sunday departures Prizren to Prishtinë)")
    if host == "0.0.0.0":
        import socket
        try: s0 = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s0.connect(("10.255.255.255", 1)); ip = s0.getsockname()[0]; s0.close()
        except OSError: ip = "<this laptop's address>"
        print(f"On the phone open {scheme}://{ip}:{port}/driver.html" + ("  (accept the certificate warning once)" if scheme == "https" else "  (location needs --https)"))
    srv.serve_forever()
