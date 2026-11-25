# NutriScan AI - Dataset Research Record

## Phase 4.1: Dataset Research and Selection

### Primary Dataset
Name: Open Food Facts Product Database
Official Source: https://world.openfoodfacts.org/
Documentation: https://openfoodfacts.github.io/documentation/
Purpose: Investigate packaged food products, nutrition, ingredients, allergens, additives, NOVA groups and nutritional classification labels.

### Secondary Dataset
Name: USDA FoodData Central
Official Source: https://fdc.nal.usda.gov/
Licence: CC0 1.0 Universal.
Purpose: Secondary nutritional composition reference.

### Potential Features
Energy, proteins, carbohydrates, sugars, total fat, saturated fat, fibre, sodium, salt, food category, additive count and NOVA group.

### Potential Target Variables
Nutri-Score grade and NOVA processing group. Both are provisional pending label validation.

### Data Quality Risks
Missing values, duplicate products, inconsistent units, incorrect records, crowdsourced data, class imbalance and brand overlap between training and testing.

### Licensing
Open Food Facts: ODbL, subject to attribution and share-alike obligations.
USDA FoodData Central: CC0 1.0 Universal.

### Current Status
Research initiated. Dataset not downloaded. No preprocessing performed. No ML model trained. Prediction target not finalized.
