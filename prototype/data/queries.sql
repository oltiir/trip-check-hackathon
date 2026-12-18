-- Queries behind the prototype. ClickHouse, dw_travel only, run 13-12-2026 on the 02:44 UTC load.
-- Trip reports = source_name IN ('real_time_report','report_line'). Kosovo domestic = both ends in 'Kosovë', trip not deleted.

-- 1. cases.tsv : this Monday's cases (state on 06-12-2026). d0..d3 = distinct reported dates in the 42 days before
--    07-12, 30-11, 23-11 and 16-11; d21 = in the last 21 days; grid = reports per week for 12 weeks.
WITH k AS (SELECT t.trip_id AS trip_id, l.from_city AS fc, l.to_city AS tc, substring(t.departure_time,1,5) AS dep, t.operator_id AS op, t.is_reservable AS bk, toDate(t.last_timetable_change_utc) AS chg
 FROM dw_travel.trip_timetable_updates t INNER JOIN dw_travel.lines l ON l.line_id = t.line_id
 WHERE t.trip_deleted = 0 AND l.from_country = 'Kosovë' AND l.to_country = 'Kosovë'),
fb AS (SELECT trip_id, day, sum(submissions) AS n FROM dw_travel.user_feedback_daily WHERE source_name IN ('real_time_report','report_line') AND trip_id IS NOT NULL AND day BETWEEN '2026-09-14' AND '2026-12-06' GROUP BY trip_id, day),
c AS (SELECT trip_id, multiIf(toDayOfWeek(day)=7,'sun',toDayOfWeek(day)=6,'sat','wd') AS dt,
  uniqExactIf(day, day >= '2026-10-26') AS d0, uniqExactIf(day, day >= '2026-10-19' AND day < '2026-11-30') AS d1,
  uniqExactIf(day, day >= '2026-10-12' AND day < '2026-11-23') AS d2, uniqExactIf(day, day >= '2026-10-05' AND day < '2026-11-16') AS d3,
  uniqExactIf(day, day >= '2026-11-16') AS d21, sumIf(n, day >= '2026-10-26') AS n6, uniqExact(day) AS d12, sum(n) AS n12,
  sumForEach(arrayMap(w -> if(toMonday(day) = toDate('2026-09-14') + 7*w, n, 0), range(12))) AS grid
 FROM fb GROUP BY trip_id, dt)
SELECT c.trip_id, c.dt, k.fc, k.tc, k.dep, o.operator, k.bk, c.d0, c.d1, c.d2, c.d3, c.d21, c.n6, c.d12, c.n12, arrayStringConcat(arrayMap(x -> toString(x), c.grid), ',') AS grid, k.chg
FROM c INNER JOIN k ON k.trip_id = c.trip_id LEFT JOIN dw_travel.operators o ON o.operator_id = k.op
WHERE (c.dt != 'wd' AND c.d0 >= 2) OR (c.dt = 'wd' AND c.d0 >= 3)
ORDER BY c.n6 DESC, c.trip_id;

-- 2. weekly.tsv : the same rule replayed on 16 Mondays. Columns: M, reports that week, open cases, reports on open cases,
--    cases hit, then the all-day-type version of the hide step (not used on the page), reports in the next 28 days, reports on cells with no history.
WITH k AS (SELECT t.trip_id AS trip_id, t.is_reservable AS bk FROM dw_travel.trip_timetable_updates t INNER JOIN dw_travel.lines l ON l.line_id = t.line_id
 WHERE t.trip_deleted = 0 AND l.from_country = 'Kosovë' AND l.to_country = 'Kosovë'),
fb AS (SELECT f.trip_id AS trip_id, any(k.bk) AS bk, f.day AS day, multiIf(toDayOfWeek(f.day)=7,'sun',toDayOfWeek(f.day)=6,'sat','wd') AS dt, sum(f.submissions) AS n
 FROM dw_travel.user_feedback_daily f INNER JOIN k ON k.trip_id = f.trip_id
 WHERE f.source_name IN ('real_time_report','report_line') AND f.day BETWEEN '2026-05-25' AND '2026-12-06' GROUP BY f.trip_id, f.day),
w AS (SELECT toDate('2026-08-17') + 7 * number AS M FROM numbers(16)),
c AS (SELECT w.M AS M, fb.trip_id AS trip_id, fb.dt AS dt, any(fb.bk) AS bk,
  uniqExactIf(fb.day, fb.day >= w.M - 42 AND fb.day < w.M) AS d42, uniqExactIf(fb.day, fb.day >= w.M - 63 AND fb.day < w.M - 21) AS d42p,
  uniqExactIf(fb.day, fb.day >= w.M - 21 AND fb.day < w.M) AS d21,
  sumIf(fb.n, fb.day >= w.M AND fb.day < w.M + 7) AS cur, sumIf(fb.n, fb.day >= w.M AND fb.day < w.M + 28) AS nxt,
  sumIf(fb.n, fb.day >= w.M - 84 AND fb.day < w.M) AS hist
 FROM fb CROSS JOIN w GROUP BY 1, 2, 3),
x AS (SELECT *, ((dt != 'wd' AND d42 >= 2) OR (dt = 'wd' AND d42 >= 3)) AS flag,
  ((dt != 'wd' AND d42 >= 2) OR (dt = 'wd' AND d42 >= 3)) AND ((dt != 'wd' AND d42p >= 2) OR (dt = 'wd' AND d42p >= 3)) AND d21 >= 2 AS strong FROM c)
SELECT M, sum(cur), countIf(flag), sumIf(cur, flag), countIf(flag AND cur > 0), countIf(strong AND bk = 0), countIf(strong AND bk = 0 AND nxt > 0),
 sumIf(nxt, strong AND bk = 0), countIf(strong AND bk = 1), sum(nxt), sumIf(cur, hist = 0)
FROM x GROUP BY M ORDER BY M;

-- 3. The hide step (weekend, trips we do not sell), 13 Mondays 17-08..09-11 so that 28 days of follow-up exist.
--    Result: 58 cell-weeks, 24 distinct trip-days, 36 reported again within 28 days, 91 of 4,131 weekend reports.
--    Same query as 2 with: AND toDayOfWeek(f.day) >= 6 in fb, numbers(13), and
SELECT countIf(d42>=2 AND d42p>=2 AND d21>=2 AND bk=0), uniqExactIf((trip_id, dt), d42>=2 AND d42p>=2 AND d21>=2 AND bk=0),
 countIf(d42>=2 AND d42p>=2 AND d21>=2 AND bk=0 AND nxt>0), sumIf(nxt, d42>=2 AND d42p>=2 AND d21>=2 AND bk=0), sum(nxt) FROM c;

-- 4. Does an edit stop the reports? 44 Kosovo trips with a logged staff change 17-09..14-11 and 1+ report in the 28 days before,
--    against untouched trips on the same dates. Result: edited 76 -> 9 (ratio 0.118); control ratio 0.441 on 582 trips.
WITH k AS (SELECT t.trip_id AS trip_id, toDate(t.last_timetable_change_utc) AS chg, t.last_change_actor_type AS act, toDate(t.last_timetable_touch) AS touch
 FROM dw_travel.trip_timetable_updates t INNER JOIN dw_travel.lines l ON l.line_id = t.line_id
 WHERE t.trip_deleted = 0 AND l.from_country = 'Kosovë' AND l.to_country = 'Kosovë'),
fb AS (SELECT trip_id, day, sum(submissions) AS n FROM dw_travel.user_feedback_daily WHERE source_name IN ('real_time_report','report_line') AND trip_id IS NOT NULL AND day >= '2026-08-01' GROUP BY trip_id, day),
tr AS (SELECT k.trip_id AS trip_id, k.chg AS D, sumIf(fb.n, fb.day >= k.chg - 28 AND fb.day < k.chg) AS b, sumIf(fb.n, fb.day > k.chg AND fb.day <= k.chg + 28) AS a
 FROM k INNER JOIN fb ON fb.trip_id = k.trip_id WHERE k.chg BETWEEN '2026-09-17' AND '2026-11-14' AND k.act = 1 GROUP BY 1, 2 HAVING b >= 1),
dts AS (SELECT D, count() AS w FROM tr GROUP BY D),
ct AS (SELECT c.trip_id AS trip_id, dts.D AS D, any(dts.w) AS w, sumIf(fb.n, fb.day >= dts.D - 28 AND fb.day < dts.D) AS b, sumIf(fb.n, fb.day > dts.D AND fb.day <= dts.D + 28) AS a
 FROM (SELECT trip_id FROM k WHERE touch < '2026-09-17') c INNER JOIN fb ON fb.trip_id = c.trip_id CROSS JOIN dts GROUP BY 1, 2 HAVING b >= 1)
SELECT 'edited', count(), sum(b), sum(a), round(sum(a)/sum(b),3) FROM tr
UNION ALL SELECT 'control', uniqExact(trip_id), sum(b*w), sum(a*w), round(sum(a*w)/sum(b*w),3) FROM ct;

-- 5. routes.tsv : every live trip on two routes for the rider view.
SELECT t.trip_id, substring(t.departure_time,1,5), substring(t.arrival_time,1,5), o.operator, t.is_reservable, l.from_city, l.to_city
FROM dw_travel.trip_timetable_updates t INNER JOIN dw_travel.lines l ON l.line_id = t.line_id LEFT JOIN dw_travel.operators o ON o.operator_id = t.operator_id
WHERE t.trip_deleted = 0 AND ((l.from_city = 'Prizren' AND l.to_city = 'Prishtinë') OR (l.from_city = 'Pejë' AND l.to_city = 'Prishtinë'));

-- 6. Operator tab (report rate stable 0.91; other weekend trips 15.5% against 6.6%) and the rider note's next bus (59 / 78 of 91):
--    queries T1, T2, T3 in ../../research/S5-operator-ideas.md, run 13-12-2026 on the 09:44 UTC load.

-- 7. Kosovo trip reports per day by weekday, 25-05..06-12 (28 of each): Mon-Fri 3,959 / 140 = 28.3, Sat 1,252 / 28 = 44.7, Sun 1,068 / 28 = 38.1
SELECT toDayOfWeek(day) AS dow, uniqExact(day) AS days, sumIf(submissions, trip_id IN (SELECT t.trip_id FROM dw_travel.trip_timetable_updates t INNER JOIN dw_travel.lines l ON l.line_id = t.line_id WHERE l.from_country = 'Kosovë' AND l.to_country = 'Kosovë')) AS ks_rep
FROM dw_travel.user_feedback_daily WHERE source_name IN ('real_time_report','report_line') AND trip_id IS NOT NULL AND day BETWEEN '2026-05-25' AND '2026-12-06' GROUP BY dow ORDER BY dow;

-- 8. answers.tsv : "did your bus come?" answers from site tracking, 26-10..06-12 (4.9 GB read), one per person x operator x departure time x travel date,
--    people who tapped both left out. Rows with an operator = the 91 case slots; rows without = everything else. First run by session verdict1 (research/verdict1.md F3), re-run 13-12.
WITH a AS (SELECT UserBiskoId u, ContentExtra['Operator'] op, substring(ContentExtra['Departure_time'],1,5) dep,
  if(extract(PageUrlNoQuery, '(\\d{4}-\\d{2}-\\d{2})$') != '', toDate(extract(PageUrlNoQuery, '(\\d{4}-\\d{2}-\\d{2})$')), PartitionDate) AS td,
  max(EventType LIKE '%no_clicked') saidno, max(EventType LIKE '%yes_clicked') saidyes
 FROM dw_travel.bisko_events WHERE PartitionDate BETWEEN '2026-10-26' AND '2026-12-06' AND BiskoPropertyId = 180746 AND NOT match(DeviceBrowser, '(?i)bot|spider|crawl|indexer|headless')
  AND EventType IN ('past_line_list_no_clicked','past_line_no_clicked','real_time_report_no_clicked','past_line_list_yes_clicked','past_line_yes_clicked','real_time_report_yes_clicked')
 GROUP BY u, op, dep, td),
c AS (SELECT op, dep, multiIf(toDayOfWeek(td)=7,'sun',toDayOfWeek(td)=6,'sat','wd') dt, countIf(saidno AND NOT saidyes) n, countIf(saidyes AND NOT saidno) y FROM a GROUP BY op, dep, dt),
k AS (SELECT *, (op, dep, dt) IN [ /* the 91 (operator, HH:MM, day type) tuples of cases.tsv */ ] AS is_case FROM c)
SELECT if(is_case, op, '') AS o, if(is_case, dep, '') AS d, dt, sum(n), sum(y) FROM k GROUP BY o, d, dt, is_case;
