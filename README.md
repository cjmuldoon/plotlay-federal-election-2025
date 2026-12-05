# The 2025 federal election, seat by seat

The House of Representatives as the Australian Electoral Commission declared it after the election of 3 May 2025: 150 seats on the boundaries drawn in 2024, each coloured by its member’s party, then by the two-party preferred swing. Labor won 94. Beside them, 2021 Census ages for the seats whose people barely changed since 2021, and the eight closest results. Drawn in [Plotlay](https://www.getplotlay.com). **Live version, with the video:** [getplotlay.com/showcase/federal-election-2025](https://www.getplotlay.com/showcase/federal-election-2025/)

![Map of Australia’s 150 federal electorates coloured by the party that won each at the 2025 election, titled Labor won 94 of 150 seats: Labor red across the cities, Tasmania, the Northern Territory and northern Queensland, Liberal and Liberal National blue across most of Western Australia, South Australia and inland Queensland, Nationals green in inland New South Wales, independents grey. Panels show Sydney and Melbourne closer.](visuals/seats_16x9.jpg)

Labor won 94 of the 150 seats at the May 2025 federal election and the two-party swing was to Labor in 121 of the 147 seats with a comparable figure (AEC). Each seat by party and by swing on the 2024 boundaries, the Labor vote against median age, and the closest seats.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=federal-election-2025&as=client)

| Figure | What |
|---|---|
| 94 of 150 | seats won by Labor; the Coalition parties 43, independents 10, three others one each |
| 121 of 147 | seats with a two-party swing to Labor, a median of 3.5 points |
| 0.01 | points: Bradfield’s margin, Nicolette Boele over the Liberal candidate |
| 61.8% to 43.5% | median Labor two-party vote, the 19 youngest seats against the 20 oldest of 77 compared |
| 73 | seats redrawn enough since 2021 that their swing is against a notional result |

## What's here

| File | What |
|---|---|
| [`data/seats_2025.csv`](data/seats_2025.csv) | Every seat of 2025: member, party, two-party vote and swing, margin, people in common with its 2021 seat, 2021 Census median age and income where comparable |
| [`data/numbers.json`](data/numbers.json) | The figures quoted on the page |
| [`scripts/02_numbers.py`](scripts/02_numbers.py) | The 2025 federal election by seat, as the AEC declared it (au-aec-house ced2025, on the 2024 boundaries): seats by party, two-party preferred and its swing, the closest seats. |
| [`scripts/03_project.mjs`](scripts/03_project.mjs) | The example project (templates/federal-election-2025): federal electorates on the 2024 boundaries from Use boundaries, the AEC's 2025 results joined by Plotlay's public data (au-aec-house, ced2025), a formula column for the swing that leaves out three seats whose file carries the vote share in the swing column, and the charts, all through Plotlay's connector (electorates-common/lib.mjs runs it in Node against the real files on R2). |
| [`common/`](common) | The harness that runs Plotlay’s connector tools in Node against a Plotlay checkout, the chart renderer, and the population-weighted overlaps |
| [`visuals/`](visuals) | The charts and maps (JPEG, wide ones also SVG) and the video |

The CSVs load as they are into Power BI or pandas. The scripts run against a checkout of Plotlay (they use its engine and connector code) and the public boundary and data files it reads.

## Method

- **One colour a seat.** Each of the 150 electorates on the boundaries the Australian Electoral Commission drew in 2024, coloured by the party of the member it declared elected. City seats are small at the scale of the country, so Sydney and Melbourne have panels of their own, each joined to the box it enlarges.
- **The swing.** The same seats coloured by the two-party preferred swing, Labor against the Liberal and National Coalition, in percentage points: reds for a swing to Labor, blues for a swing to the Coalition, palest near zero. The AEC works this figure out in every seat, even where neither finished in the top two.
- **Redrawn seats.** Boundaries changed in New South Wales, Victoria and Western Australia in 2024. For those seats the AEC’s swing is against a notional 2022 result: the 2022 votes counted again on the new lines. Plotlay’s overlap of the 2021 and 2024 boundaries (2021 Census people) finds 73 seats whose people are less than 95% the same as before.

## Read it carefully

- All results are as declared by the Australian Electoral Commission. Two-party preferred is Labor against the Coalition; in a seat won by an independent it is still worked out, and is not who won.
- In redrawn seats the swing is against the AEC’s notional 2022 result on the new boundaries, not against the seat’s actual 2022 count.
- Three seats (Bendigo, Brisbane and Nicholls) carry their two-party share in the results file’s swing column, so their swing is left blank here rather than shown wrongly.
- The Census ages are from August 2021, almost four years before the vote, and are medians of everyone living in the seat, not of voters.
- A seat-level correlation says nothing about how any one person voted.

## Credits

Results: Australian Electoral Commission, 2025 federal election, House of Representatives, CC BY 4.0. Boundaries: Australian Bureau of Statistics, ASGS Edition 3 Commonwealth Electoral Divisions (2021 and 2024), CC BY 4.0; simplified and converted by Plotlay. Census: ABS 2021 Census of Population and Housing, General Community Profile by Commonwealth Electoral Division and by SA1, CC BY 4.0. Map: Plotlay’s Quiet base map, © OpenStreetMap contributors (ODbL), tiles Protomaps.
