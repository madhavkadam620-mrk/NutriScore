import csv
import json
from collections import defaultdict

path = "datasets/raw/open_food_facts_india_raw.csv"

nutrients = [
    "proteins", "carbohydrates", "fat",
    "sugars", "saturated-fat", "fiber", "sodium"
]

stats = defaultdict(lambda: {
    "g": 0, "mg": 0, "other": 0,
    "above_100_raw": 0, "above_100_converted": 0
})

with open(path, encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        try:
            data = json.loads(row["nutriments"] or "[]")
        except (json.JSONDecodeError, TypeError):
            continue

        for item in data:
            name = item.get("name")
            if name not in nutrients or item.get("100g") is None:
                continue

            try:
                value = float(item["100g"])
            except (ValueError, TypeError):
                continue

            unit = str(item.get("unit") or "").lower()
            s = stats[name]

            if unit == "g":
                s["g"] += 1
                converted = value
            elif unit == "mg":
                s["mg"] += 1
                converted = value / 1000
            else:
                s["other"] += 1
                continue

            if value > 100:
                s["above_100_raw"] += 1

            if converted > 100:
                s["above_100_converted"] += 1

print("\nUNIT CONVERSION AUDIT")
for name in nutrients:
    print(name, dict(stats[name]))