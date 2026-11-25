import csv
import json
from collections import defaultdict

path = "datasets/raw/open_food_facts_india_raw.csv"

nutrients = [
    "energy-kcal", "proteins", "carbohydrates", "fat",
    "sugars", "saturated-fat", "fiber", "sodium"
]

counts = defaultdict(lambda: defaultdict(int))
totals = defaultdict(int)

with open(path, encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        group = (row["nova_group"] or "").strip()

        if group not in ("1", "2", "3", "4"):
            continue

        totals[group] += 1

        try:
            data = json.loads(row["nutriments"] or "[]")
        except (json.JSONDecodeError, TypeError):
            data = []

        available = set()

        for item in data:
            name = item.get("name")
            value = item.get("100g")

            if name in nutrients and value is not None:
                available.add(name)

        for nutrient in available:
            counts[group][nutrient] += 1

print("\nNUTRIENT COVERAGE BY NOVA CLASS")
print("=" * 75)
print(f"{'Nutrient':<20}{'NOVA 1':>12}{'NOVA 2':>12}{'NOVA 3':>12}{'NOVA 4':>12}")

for nutrient in nutrients:
    print(f"\n{nutrient}")
    for group in ("1", "2", "3", "4"):
        count = counts[group][nutrient]
        total = totals[group]
        pct = count / total * 100 if total else 0
        print(f"  NOVA {group}: {count}/{total} ({pct:.2f}%)", end="")
    print()

print("\nCLASS TOTALS:", dict(totals))