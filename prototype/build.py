"""Turn the saved warehouse results (data/*.tsv) into data.js for the page. Run: python3 build.py"""
import json, pathlib
D = pathlib.Path(__file__).parent
rows = lambda f: [l.split("\t") for l in (D / "data" / f).read_text().splitlines() if l]
rule = lambda dt, d: d >= (3 if dt == "wd" else 2)   # weekdays: 3+ dates in 42 days; Saturday or Sunday: 2+

# "did your bus come?" answers from site tracking, 26-10..06-12, per operator + time + day type (answers.tsv; rows with no operator = everything else)
ans = {(r[0], r[1], r[2]): (int(r[3]), int(r[4])) for r in rows("answers.tsv")}
cases = []
for r in rows("cases.tsv"):
    tid, dt, fc, tc, dep, op, bk, d0, d1, d2, d3, d21, n6, d12, n12, grid, chg = r
    d0, d1, d2, d3, d21 = map(int, (d0, d1, d2, d3, d21))
    assert rule(dt, d0), r
    # ask: operator messaged and riders asked, automatically. Weekdays never go further: 3 of 30 is too thin to hide on.
    # weekend, 3+ of the last 6 such days: one staff click to stop showing it; hidden by itself at 4+ when we do not sell it
    stage = "ask"
    if dt != "wd" and d0 >= 3: stage = "hidden" if bk == "0" and d0 >= 4 else "approve"
    if chg != "NULL" and chg >= "2026-11-16": stage = "watch"   # edited in the last 3 weeks ("NULL" sorts above any date, so test it first)
    no, yes = ans.get((op, dep, dt), (0, 0))
    held = yes > 0 and yes >= no and stage != "watch"   # the brake: as many riders say it came as say it did not
    if held: stage = "ask"
    cases.append(dict(no=no, yes=yes, held=held, trip=int(tid), dt=dt, frm=fc, to=tc, dep=dep, op=op, bk=bk == "1", dates6=d0, n6=int(n6),
                      dates12=int(d12), n12=int(n12), grid=list(map(int, grid.split(","))), chg=None if chg == "NULL" else chg, stage=stage))
weekly = [dict(zip("M reports cases onCases hit hide hideAgain hideReports strongBk reports28 noHist".split(),
                   [r[0]] + list(map(int, r[1:])))) for r in rows("weekly.tsv")]
routes = [dict(trip=int(r[0]), dep=r[1], arr=r[2], op=r[3], bk=r[4] == "1", frm=r[5], to=r[6]) for r in rows("routes.tsv")]

assert len(cases) == 91 and len({c["op"] for c in cases}) == 52 and len(weekly) == 16 and len(routes) == 102
assert sum(w["reports"] for w in weekly) == 3376
DT = ("wd", "sat", "sun")
proof = dict(  # each from one warehouse query, SQL in README.md
    reports6w=1225,                                  # Kosovo trip reports 26-10..06-12 (S2)
    fix=dict(trips=44, before=76, after=9, ctrlTrips=582, ctrlRatio=0.441),
    hide=dict(cellWeeks=58, tripDays=24, again=36, reports=91, allWeekend=4131, weeks=13),
    rates=[["Monday to Friday", 2.5], ["Saturday", 4.3], ["Sunday", 11.9]],
    perDay=[["Monday to Friday", 28.3], ["Saturday", 44.7], ["Sunday", 38.1]],   # Kosovo trip reports per day, 25-05..06-12 (queries.sql 7)
    answers=dict(case=[sum(c["no"] for c in cases), sum(c["yes"] for c in cases)], other=[sum(ans["", "", d][0] for d in DT), sum(ans["", "", d][1] for d in DT)],
                 byDay=[[l, ans["", "", d][0] + sum(c["no"] for c in cases if c["dt"] == d), ans["", "", d][1] + sum(c["yes"] for c in cases if c["dt"] == d)]
                        for d, l in zip(DT, ("Monday to Friday", "Saturday", "Sunday"))], held=sum(c["held"] for c in cases), withAnswer=sum(c["no"] + c["yes"] > 0 for c in cases)))
assert proof["answers"]["case"] == [173, 32] and proof["answers"]["other"] == [904, 808], proof["answers"]
out = dict(asOf="2026-12-07", dataTo="2026-12-06", cells=4341 * 3, cases=cases, weekly=weekly, routes=routes, proof=proof)
(D / "data.js").write_text("window.DATA = " + json.dumps(out, ensure_ascii=False) + ";\n")
from collections import Counter
st = Counter(c["stage"] for c in cases)
assert set(st) <= {"ask", "approve", "hidden", "watch"} and sum(st.values()) == len(cases), st
print(st, "bookable cases:", sum(c["bk"] for c in cases), "touched since 19-11:", sum(bool(c["chg"]) for c in cases))
