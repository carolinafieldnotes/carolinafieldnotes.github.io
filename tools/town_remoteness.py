"""Refresh the explorer's optional remoteness dataset from the published workbook (openpyxl)."""
import json
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]


def export():
    book = load_workbook(ROOT / "downloads/nc-towns-population-rankings.xlsx",
                         read_only=True, data_only=True)
    towns = json.loads((ROOT / "assets/town-populations.json").read_text())
    population = {name: (county, year, peak, estimate)
                  for name, county, year, peak, estimate, *_ in towns}
    sheet = {r[0]: (r[1], r[3], r[2], r[5]) for r in book["Population"].iter_rows(min_row=6, values_only=True)}
    if len(population) != len(towns) or sheet != population:
        raise ValueError("Check names, counties, census peaks and July estimates before joining")
    metrics = {}
    for row in book["Remoteness"].iter_rows(min_row=7, values_only=True):
        rank, name, county, near, wide, wide_rank, people, _, minutes, destination = row[:10]
        if name in metrics or population[name][0] != county or rank != len(metrics) + 1:
            raise ValueError(f"Check workbook match or rank for {name}")
        if not (0 <= near <= 1 and 0 <= wide <= 1 and minutes >= 0 and people >= 0 and destination):
            raise ValueError(f"Invalid measure for {name}")
        metrics[name] = dict(rank=rank, cover5=near, cover10=wide, rank10=wide_rank,
                             people5=people, minutes=minutes, destination=destination)
    book.close()
    if len(metrics) != 75:
        raise ValueError("Review study coverage and the published leaderboards")
    (ROOT / "assets/town-remoteness.json").write_text(
        json.dumps(metrics, ensure_ascii=False, indent=2) + "\n")
    print(f"Matched {len(metrics)} remoteness records to {len(towns)} municipalities")


if __name__ == "__main__":
    export()
