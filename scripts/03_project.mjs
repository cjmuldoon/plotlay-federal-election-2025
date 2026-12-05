// The example project (templates/federal-election-2025): federal electorates on the 2024 boundaries from Use boundaries,
// the AEC's 2025 results joined by Plotlay's public data (au-aec-house, ced2025), a formula column for the swing that
// leaves out three seats whose file carries the vote share in the swing column, and the charts, all through Plotlay's
// connector (electorates-common/lib.mjs runs it in Node against the real files on R2). Also a table of the 77 seats whose
// people are at least 95% the same as a 2021 seat's, with 2021 Census median age and household income
// (scripts/02_numbers.py), for the scatter.
//   node scripts/03_project.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { setup } from '../common/lib.mjs';
const [PL, B] = process.argv.slice(2);
const L = await setup(PL);
const A = await L.core('agent.js'), PT = await L.core('parties.js');
const p = A.newProject({ name: 'The 2025 federal election by seat', lat: -28, lng: 134, basemap: 'quiet' });
p.id = 'p_federal_election_2025';
const pid = L.add(p);
const LAYER = 'Federal electorates, 2025 election';
await L.call(pid, 'use_boundaries', { set: 'au-ced-2024', extent: { view: [112, -44, 154, -10] }, name: LAYER });
await L.call(pid, 'add_public_data', { dataset: 'au-aec-house', level: 'ced2025' });
// the swing on a second copy of the seats (a layer has one colouring at a time)
const SWING = 'Two-party swing, 2025 election';
await L.call(pid, 'use_boundaries', { set: 'au-ced-2024', extent: { view: [112, -44, 154, -10] }, name: SWING });
await L.call(pid, 'add_public_data', { dataset: 'au-aec-house', level: 'ced2025', layer: SWING });
await L.call(pid, 'edit_data_table', { layer: SWING, add_calcs: [{ name: 'swing_to_labor', expr: 'if(tpp_swing = tpp_labor_pct or tpp_swing = tpp_coalition_pct, null, tpp_swing)' }] });
const AEC = 'Results: Australian Electoral Commission, 2025 federal election, House of Representatives, CC BY 4.0';
const SYD = { view: { center: [-33.84, 151.03], zoom: 9 }, label: 'Sydney' }, MEL = { view: { center: [-37.86, 145.05], zoom: 9 }, label: 'Melbourne' };
const BNE = { view: { center: [-27.5, 152.95], zoom: 9 }, label: 'Brisbane' }, PER = { view: { center: [-31.98, 115.88], zoom: 9 }, label: 'Perth' };
const wide = { insets: [{ ...SYD, at: [0.979, 0.04] }, { ...MEL, at: [0.979, 0.83] }] };
const sq = { view: { center: [-37, 137], zoom: 2.7 }, insets: [{ ...SYD, view: { ...SYD.view, zoom: 8.6 }, at: [0.98, 0.3] }, { ...MEL, view: { ...MEL.view, zoom: 8.6 }, at: [0.98, 0.76] }] };
const made = [];
const chart = async (a) => { const r = await L.call(pid, 'make_chart', a); const ch = L.get(pid).charts.at(-1); made.push(ch.id); return ch; };
// 1. who won each seat (the layer's party colours)
const seats = { source: LAYER, type: 'map', title: 'Labor won 94 of 150 seats', subtitle: 'Each seat by the party of its member, as the AEC declared them after the May 2025 election', credit: AEC, legendTitle: 'Seat won by' };
await chart({ ...seats, size: '16:9', map: wide });
await chart({ ...seats, subtitle: 'Each seat by its member’s party, as declared by the AEC', size: '1:1', map: sq });
// 2. the two-party swing (formula column), red to Labor and blue to the Coalition, 0 in the middle
for (const c of L.get(pid).dataLayers.find((d) => d.name === SWING).calcs || []) if (c.name === 'swing_to_labor') c.label = 'Swing to Labor, points';
await L.call(pid, 'style_data_layer', { layer: SWING, by: 'swing_to_labor', method: 'manual', breaks: [-6, -3, 0, 3, 6, 9], palette: 'rdbu', reverse: true, mid: 0 });
const swing = { source: SWING, type: 'map', title: 'A swing to Labor in 121 of 147 seats', subtitle: 'Two-party preferred swing, Labor against the Coalition, in points, as the AEC worked it out (redrawn seats against a notional 2022 result)', credit: AEC, legendTitle: 'Swing to Labor', map: { noData: 'No comparable swing' } };
await chart({ ...swing, size: '16:9', map: { ...wide, noData: 'Swing not in the file' } });
await chart({ ...swing, subtitle: 'Two-party preferred swing in points, as the AEC worked it out', size: '1:1', map: { ...sq, noData: 'Swing not in the file' } });
// 3. Census context: the table of the 77 seats with the same people as a 2021 seat
const csv = fs.readFileSync(path.join(B, 'data/seats_2025.csv'), 'utf8').trim().split('\n');
const head = csv[0].split(','), keep = ['name', 'party_group', 'tpp_labor_pct', 'median_age', 'median_household_income_weekly', 'same_people_pct'];
const ix = keep.map((k) => head.indexOf(k));
const rows = csv.slice(1).map((l) => l.split(',')).filter((v) => v[head.indexOf('median_age')] !== '');
const tcsv = [keep.join(','), ...rows.map((v) => ix.map((i) => v[i]).join(','))].join('\n');
await L.call(pid, 'add_table', { name: 'Seats with 2021 Census figures', csv: tcsv, source: 'AEC 2025 results; ABS 2021 Census by Commonwealth Electoral Division (2021 boundaries), CC BY 4.0. Only seats whose 2024 boundaries hold at least 95% the same people as a 2021 seat, both ways.' });
const partyCols = Object.fromEntries(['Labor', 'Liberal', 'Liberal National', 'Nationals', 'Greens', 'Independent', "Katter's Australian Party", 'Centre Alliance'].map((k) => [k, PT.partyColour(k)]));
const scat = { catColours: partyCols, source: 'Seats with 2021 Census figures', type: 'scatter', x: 'median_age', y: ['tpp_labor_pct'], series: 'party_group', label: 'name', title: 'Younger seats leaned to Labor', subtitle: 'Two-party preferred vote for Labor, 2025, against the median age at the 2021 Census, 77 seats whose people barely changed since 2021', xLabel: 'Median age, 2021 Census', yLabel: 'Labor, two-party preferred (%)', corr: 'pearson', trend: true, refs: [{ kind: 'value', value: 50 }], pointLabels: ['Grey', 'Mallee', 'Fowler', 'Lyne', 'Cowper', 'Gellibrand', 'Fraser', 'Groom'], credit: 'Results: AEC 2025, CC BY 4.0. Median age: ABS 2021 Census by Commonwealth Electoral Division, CC BY 4.0', zero: false };
await chart({ ...scat, size: '16:9' });
await chart({ ...scat, size: '1:1' });
// 4. the closest seats
const close = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8')).closest;
await L.call(pid, 'add_table', { name: 'Closest seats', csv: ['seat,won_by,runner_up,margin', ...close.map((c) => `${c.name},${c.party_group},${c.tcp_runner_up},${c.margin}`)].join('\n'), source: 'AEC 2025 results, CC BY 4.0' });
const bar = { source: 'Closest seats', type: 'bar', x: 'seat', y: ['margin'], title: 'Bradfield was decided by 0.01 points', subtitle: 'The eight closest seats of 2025: the winner’s two-candidate share above 50%, in points', colour: { by: 'single' }, highlight: ['Bradfield'], sort: 'asc', format: { decimals: 2 }, yLabel: 'Margin, points', credit: 'AEC 2025 results, CC BY 4.0' };
await chart({ ...bar, size: '16:9' });
await chart({ ...bar, size: '1:1' });
const q = L.get(pid);
q.view = { center: [-28, 134], zoom: 4 };
// the swing copy hidden on the map at first (it opens in Analysis and the Map key turns it on)
const sw = q.dataLayers.find((d) => d.name === SWING); q.layers.find((l) => l.id === sw.layerId).visible = false;
for (const id of made) { const ch = q.charts.find((c) => c.id === id); }
console.log(made.length, 'charts');
console.log(L.saveTemplate(pid, 'federal-election-2025'));
