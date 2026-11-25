import csv, json, sys
import numpy as np

path = 'datasets/raw/open_food_facts_india_raw.csv'
FEATURES = ['energy-kcal', 'proteins', 'carbohydrates', 'fat', 'sugars', 'saturated-fat', 'fiber', 'sodium']
VALID_NOVA = {'1','2','3','4'}

out_of_range = {f: 0 for f in FEATURES}
all_vals = {f: [] for f in FEATURES}

with open(path, encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        nova = (row.get('nova_group') or '').strip()
        if nova not in VALID_NOVA:
            continue
        nm_raw = row.get('nutriments') or ''
        try:
            nm = json.loads(nm_raw) if nm_raw.strip() not in ('', '[]') else []
        except:
            nm = []
        for item in nm:
            name = item.get('name')
            if name not in FEATURES:
                continue
            val_100g = item.get('100g')
            if val_100g is None:
                continue
            try:
                v = float(val_100g)
            except:
                continue
            unit = str(item.get('unit') or '').lower()
            if unit == 'mg':
                v = v / 1000.0
            elif name == 'energy-kcal' and unit not in ('kcal',):
                continue
            elif name != 'energy-kcal' and unit not in ('g',):
                continue
            if not np.isfinite(v) or v < 0:
                continue
            if name != 'energy-kcal' and v > 100:
                out_of_range[name] += 1
            elif name == 'energy-kcal' and v > 1000:
                out_of_range[name] += 1
            else:
                all_vals[name].append(v)

print('OUT-OF-RANGE AFTER UNIT CONVERSION (rejected):')
for f, c in out_of_range.items():
    print('  ' + f + ': ' + str(c))
print()
print('DESCRIPTIVE STATS:')
print('  Feature                 Count      Min      p25      Med      p75      Max')
for f in FEATURES:
    vals = np.array(all_vals[f])
    if len(vals) == 0:
        print('  ' + f + ': NO DATA')
        continue
    row_str = '  {:<22}  {:>7}  {:>8.3f}  {:>8.3f}  {:>8.3f}  {:>8.3f}  {:>8.3f}'.format(
        f, len(vals), vals.min(), np.percentile(vals,25), np.percentile(vals,50), np.percentile(vals,75), vals.max())
    print(row_str)
