"""The 2025 federal election by seat, as the AEC declared it (au-aec-house ced2025, on the 2024 boundaries): seats by
party, two-party preferred and its swing, the closest seats. Seats redrawn since 2022 are marked from the overlap between
the 2021 and 2024 boundaries (population-weighted, 2021 Census persons by SA1): a seat whose people are less than 95%
the same as its 2021 namesake's, both ways, is "redrawn" and its swing is the AEC's, against a notional 2022 result on
the new lines. Census 2021 context (median age, median household income) is shown only for seats whose 2024 boundaries
hold at least 95% the same people as a 2021 seat, both ways; the rest are left blank rather than guessed. Three seats
(Bendigo, Brisbane, Nicholls) carry their two-party share in the file's swing column; their swing is left blank.
  python3 -I scripts/02_numbers.py <build dir>"""
import csv, json, sys, statistics as st
B = sys.argv[1]
res = list(csv.DictReader(open(f'{B}/raw/ced2025.csv')))
prev = {r['code']: r for r in csv.DictReader(open(f'{B}/raw/ced2022.csv'))}
cen = {r['code']: r for r in csv.DictReader(open(f'{B}/raw/au_census2021_ced.csv'))}
ov = list(csv.DictReader(open(f'{B}/raw/au_ced2021__ced2024.csv')))
best = {}
for r in ov:
    p = float(r['persons'] or 0)
    if p > best.get(r['to_code'], (None, -1, 0, 0))[1]: best[r['to_code']] = (r['from_code'], p, float(r['pop_share_of_from']), float(r['pop_share_of_to']))
rows = []
bad = lambda r: r['tpp_swing'] in (r['tpp_labor_pct'], r['tpp_coalition_pct'])
for r in res:
    f, p, sf, stt = best[r['code']]
    same = min(sf, stt)
    c = cen.get(f) if same >= 0.95 else None
    prevr = prev.get(f)
    rows.append({'code': r['code'], 'name': r['name'], 'party_group': r['party_group'], 'member': r['member'], 'tpp_labor_pct': float(r['tpp_labor_pct']), 'tpp_swing': None if bad(r) else float(r['tpp_swing']),
        'margin': float(r['margin']), 'tcp_runner_up': r['tcp_runner_up'], 'enrolment': int(r['enrolment']),
        'from_2021': f, 'same_people_pct': round(same * 100, 1), 'redrawn': same < 0.95,
        'party_2022': prevr['party_group'] if prevr and same >= 0.95 else '',
        'median_age': float(c['median_age']) if c else None, 'median_household_income_weekly': float(c['median_household_income_weekly']) if c else None})
w = csv.DictWriter(open(f'{B}/data/seats_2025.csv', 'w'), fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
from collections import Counter
parties = Counter(r['party_group'] for r in rows)
sw = [r['tpp_swing'] for r in rows if r['tpp_swing'] is not None]
ctx = [r for r in rows if r['median_age'] is not None]
def corr(x, y):
    mx, my = st.mean(x), st.mean(y); sx = sum((a - mx) ** 2 for a in x) ** .5; sy = sum((b - my) ** 2 for b in y) ** .5
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / sx / sy
out = {'seats': len(rows), 'parties': dict(parties.most_common()), 'swing_to_labor_seats': sum(1 for s in sw if s > 0), 'swing_mean': round(st.mean(sw), 2), 'swing_median': round(st.median(sw), 2),
    'tpp_labor_median': round(st.median(r['tpp_labor_pct'] for r in rows), 2),
    'redrawn': sum(r['redrawn'] for r in rows), 'with_census': len(ctx),
    'closest': [{k: r[k] for k in ('name', 'party_group', 'member', 'margin', 'tcp_runner_up')} for r in sorted(rows, key=lambda r: r['margin'])[:8]],
    'biggest_swing_to_labor': [{k: r[k] for k in ('name', 'party_group', 'tpp_swing')} for r in sorted([r for r in rows if r['tpp_swing'] is not None], key=lambda r: -r['tpp_swing'])[:6]],
    'biggest_swing_away': [{k: r[k] for k in ('name', 'party_group', 'tpp_swing')} for r in sorted([r for r in rows if r['tpp_swing'] is not None], key=lambda r: r['tpp_swing'])[:6]],
    'corr_age_tpp': round(corr([r['median_age'] for r in ctx], [r['tpp_labor_pct'] for r in ctx]), 2),
    'corr_income_tpp': round(corr([r['median_household_income_weekly'] for r in ctx], [r['tpp_labor_pct'] for r in ctx]), 2),
    'swing_blank': [r['name'] for r in rows if r['tpp_swing'] is None],
    'changed_hands': [{k: r[k] for k in ('name', 'party_2022', 'party_group')} for r in rows if r['party_2022'] and r['party_2022'] != r['party_group']]}
young = sorted(ctx, key=lambda r: r['median_age']); 
out['youngest_10_tpp_median'] = round(st.median(r['tpp_labor_pct'] for r in young[:10]), 1); out['oldest_10_tpp_median'] = round(st.median(r['tpp_labor_pct'] for r in young[-10:]), 1)
q = len(ctx) // 4
out['age_quartiles_tpp'] = [round(st.median(r['tpp_labor_pct'] for r in young[i * q:(i + 1) * q if i < 3 else None]), 1) for i in range(4)]
out['age_quartile_bounds'] = [young[0]['median_age'], young[q]['median_age'], young[2 * q]['median_age'], young[3 * q]['median_age'], young[-1]['median_age']]
json.dump(out, open(f'{B}/numbers.json', 'w'), indent=1)
print(json.dumps(out, indent=1)[:3500])
