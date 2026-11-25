# NutriScan AI – Machine Learning Experimentation Plan

> **Project Title:** An Explainable Machine Learning Framework for Packaged Food Ingredient Analysis, Nutritional Risk Classification and Intelligent Product Recommendation  
> **Document Version:** 1.0.0  
> **Last Updated:** 2026-11-21  
> **Scope:** Academic Research, IEEE Conference Paper Methodology & Production ML Pipeline  

---

## Table of Contents

1. [Experimentation Philosophy & Objectives](#1-experimentation-philosophy--objectives)
2. [Dataset Overview & Acquisition](#2-dataset-overview--acquisition)
3. [Feature Engineering & Preprocessing Pipeline](#3-feature-engineering--preprocessing-pipeline)
4. [Multiclass Nutritional Risk Classification](#4-multiclass-nutritional-risk-classification)
   - [4.1 Baseline & Individual Classifiers](#41-baseline--individual-classifiers)
   - [4.2 Advanced Ensemble Learning Paradigms](#42-advanced-ensemble-learning-paradigms)
5. [Nutritional Value Regression Analysis](#5-nutritional-value-regression-analysis)
6. [Unsupervised Nutritional Clustering & Segmentation](#6-unsupervised-nutritional-clustering--segmentation)
7. [Explainable AI (XAI) Framework – SHAP](#7-explainable-ai-xai-framework--shap)
8. [Heuristic Search Algorithms for Product Recommendation](#8-heuristic-search-algorithms-for-product-recommendation)
9. [Experimental Evaluation Protocol & Cross-Validation](#9-experimental-evaluation-protocol--cross-validation)
10. [Model Selection & Production Deployment Criteria](#10-model-selection--production-deployment-criteria)
11. [Model Serialization & Experiment Tracking Database](#11-model-serialization--experiment-tracking-database)
12. [Deterministic Expert System Rules Engine](#12-deterministic-expert-system-rules-engine)

---

## 1. Experimentation Philosophy & Objectives

In modern food technology applications, nutritional profiling has historically relied upon static regulatory tables. However, emerging ultra-processed foods present intricate combinations of refined sugars, artificial sweeteners, and modified fats that demand predictive statistical modeling.

NutriScan AI implements a multi-paradigm machine learning framework satisfying three primary objectives:
1. **Academic Evaluation & IEEE Paper Benchmarking:** Rigorously compare 9 classical, kernel, probabilistic, and ensemble machine learning algorithms across standardized multiclass performance metrics using 5-fold Stratified Cross-Validation.
2. **Mathematical Interpretability:** Eliminate black-box opacity through cooperative game theory (Shapley values), computing exact local feature attributions for every prediction.
3. **Clinical Grounding & Safety:** Enforce deterministic expert-system boundary rules that override or complement ML outputs to guarantee regulatory fidelity.

---

## 2. Dataset Overview & Acquisition

### 2.1 Primary Source: Open Food Facts

The primary training dataset is derived from the Open Food Facts global database export:
- **Source URL:** `https://world.openfoodfacts.org/data`
- **License:** Open Database License (ODbL) v1.0
- **Volume:** ~3,000,000 global products; filtered to ~250,000 high-completeness packaged food items with verified nutritional declarations.

### 2.2 Feature Selection & Schema

| Feature Name | Data Type | Measurement Unit | Domain Range | Description |
|---|---|---|---|---|
| `energy_100g` | Float | $kJ / 100g$ ($kcal$) | $[0, 3700]$ | Total caloric density per 100g |
| `fat_100g` | Float | $g / 100g$ | $[0, 100]$ | Total lipid concentration |
| `saturated-fat_100g` | Float | $g / 100g$ | $[0, 100]$ | Saturated fatty acid concentration |
| `trans-fat_100g` | Float | $g / 100g$ | $[0, 100]$ | Industrial/naturally occurring trans fats |
| `carbohydrates_100g` | Float | $g / 100g$ | $[0, 100]$ | Total carbohydrate mass |
| `sugars_100g` | Float | $g / 100g$ | $[0, 100]$ | Free and naturally occurring simple sugars |
| `fiber_100g` | Float | $g / 100g$ | $[0, 100]$ | Indigestible dietary fiber |
| `proteins_100g` | Float | $g / 100g$ | $[0, 100]$ | Total protein content |
| `sodium_100g` | Float | $mg / 100g$ | $[0, 40000]$ | Elemental sodium ($salt \approx sodium \times 2.5$) |
| `pnns_groups_1` | Categorical | String tag | Categorical | Primary high-level category (e.g., Beverages) |
| `pnns_groups_2` | Categorical | String tag | Categorical | Granular sub-category (e.g., Fruit juices) |

### 2.3 Target Variable & Ground Truth: Official Nutri-Score vs. Supervised ML

#### 2.3.1 Official Nutri-Score Algorithm (2023 Revised Specification)
The ground-truth classification labels in Open Food Facts are computed via the official **2023 Revised Nutri-Score Algorithm** (formally developed and published by the international Scientific Committee of the Nutri-Score representing France, Germany, Belgium, Luxembourg, the Netherlands, Spain, and Switzerland; implemented from 2024 onwards).

The official algorithm is a deterministic points calculation evaluated per $100\text{g}$ (solid foods) or $100\text{ml}$ (beverages):
$$\text{Nutri-Score Points} = \text{Negative Component Points } (N) - \text{Positive Component Points } (P)$$

- **Authoritative Technical Scoring Grids:**
  1. *General Solid Foods (Negative Points $N$: Max 55 Points):*
     - **Energy ($kJ/100g$):** $0\text{--}10$ points (steps of $335\text{ kJ}$: $\le 335\text{ kJ} \rightarrow 0\text{ pts}$, scaling linearly up to $> 3350\text{ kJ} \rightarrow 10\text{ pts}$).
     - **Saturated Fatty Acids ($g/100g$):** $0\text{--}10$ points (steps of $1\text{ g}$: $\le 1\text{ g} \rightarrow 0\text{ pts}$, scaling up to $> 10\text{ g} \rightarrow 10\text{ pts}$).
     - **Sugars ($g/100g$):** $0\text{--}15$ points (Sugar Ib scale revised in 2023: $\le 3.4\text{ g} \rightarrow 0\text{ pts}$, $> 3.4 \rightarrow 1, > 6.8 \rightarrow 2, \dots$ scaling up to $> 51\text{ g} \rightarrow 15\text{ pts}$).
     - **Salt ($g/100g$) / Sodium ($mg/100g$):** $0\text{--}20$ points (direct salt scale aligned with EU FIC: $\le 0.2\text{ g salt} / 90\text{mg Na} \rightarrow 0\text{ pts}$, scaling in increments of $0.2\text{ g salt} / 90\text{mg Na}$ up to $> 4.0\text{ g salt} / 1800\text{mg Na} \rightarrow 20\text{ pts}$).
     - Maximum potential unfavorable points: $10 + 10 + 15 + 20 = 55\text{ points}$.
  2. *General Solid Foods (Positive Points $P$: Max 17 Points):*
     - **Fruits, Vegetables, Legumes (%):** $0\text{--}5$ points ($\le 40\% \rightarrow 0\text{ pts}$, $> 40\% \rightarrow 1\text{ pt}$, $> 60\% \rightarrow 2\text{ pts}$, $> 80\% \rightarrow 5\text{ pts}$). Note: In the 2023 revision, nuts and culinary oils were removed from this component and relocated to the dedicated fats/oils category.
     - **Dietary Fiber ($g/100g$, AOAC method):** $0\text{--}5$ points ($\le 3.0\text{ g} \rightarrow 0\text{ pts}$, $> 3.0 \rightarrow 1, > 4.1 \rightarrow 2, > 5.2 \rightarrow 3, > 6.3 \rightarrow 4, > 7.4\text{ g} \rightarrow 5\text{ pts}$).
     - **Protein ($g/100g$):** $0\text{--}7$ points ($\le 2.4\text{ g} \rightarrow 0\text{ pts}$, scaling in increments of $2.4\text{ g}$ up to $> 16.8\text{ g} \rightarrow 7\text{ pts}$).
  3. *Category-Specific Special Rules:*
     - **General Foods Protein Rule:** If $N \ge 11$, protein points are only subtracted if fruit/vegetable points $\ge 5$. If fruit/vegetable points $< 5$, $\text{Final Score} = N - (\text{Fiber} + \text{Fruits/Veg})$.
     - **Cheeses:** Exemption from the protein cap: protein points are ALWAYS credited ($N - P$) regardless of whether $N \ge 11$, acknowledging calcium and bioavailable protein density.
     - **Red Meat:** Protein points are capped at a maximum of 2 points under the 2023 revision to prevent high-saturated-fat red meats from receiving favorable ratings.
     - **Fats, Oils, Nuts & Seeds:** Nuts and seeds are evaluated under this category. Saturated fat is assessed based on the ratio of saturated fatty acids to total lipid mass ($\text{SatFat} / \text{TotalFat}$) on a $0\text{--}10$ scale, rather than absolute saturated fat.
     - **Beverages (2023/2024 Revised Algorithm):** Water is the ONLY beverage entitled to Class A. Dairy and plant-based milks are evaluated under the beverage category. Sugars scale up to 10 points (non-linear scale); energy scales up to 10 points; non-nutritive intense sweeteners (NNS) add 4 unfavorable points to prevent artificially sweetened diet sodas from landing in top grades.
- **A–E Grade Boundaries by Product Category:**
  - *General Solid Foods:*
    - **Class A:** $\text{Score} \le 0$ (Dark Green — High Nutritional Quality)
    - **Class B:** $1 \le \text{Score} \le 2$ (Light Green)
    - **Class C:** $3 \le \text{Score} \le 10$ (Yellow)
    - **Class D:** $11 \le \text{Score} \le 18$ (Orange)
    - **Class E:** $\text{Score} \ge 19$ (Dark Orange / Red — Low Nutritional Quality)
  - *Beverages (2023/2024 Cut-offs):*
    - **Class A:** Exclusively Plain Water (unflavored, still or sparkling)
    - **Class B:** $\text{Score} \le 2$
    - **Class C:** $3 \le \text{Score} \le 6$
    - **Class D:** $7 \le \text{Score} \le 9$
    - **Class E:** $\text{Score} \ge 10$
  - *Fats, Oils, Nuts & Seeds:* Scored with category-specific boundaries allowing unsaturated vegetable oils (olive, rapeseed, walnut) to achieve Class B.

#### 2.3.2 Supervised Machine Learning Model Distinction
While the official Nutri-Score is a deterministic regulatory formula, it strictly requires ingredient declarations (% fruits/vegetables/nuts) that standard consumer packaging and crowdsourced databases frequently omit.

The **NutriScan AI Multiclass Machine Learning Model** is an independent, inductive statistical classifier:
- **Input:** Continuous declared nutritional feature vector $\mathbf{x} = [\text{energy}, \text{fat}, \text{sat\_fat}, \text{carbs}, \text{sugars}, \text{fiber}, \text{protein}, \text{sodium}, \text{derived ratios}]$.
- **Output:** Predicted discrete class $Y \in \{A, B, C, D, E\}$, accompanied by the 5-class posterior probability distribution $\mathbf{P}(Y \mid \mathbf{x})$, prediction confidence, and game-theoretic SHAP local feature attributions.
- **Distinction:** The ML model does not replace or redefine the official calculation; rather, it provides an intelligent probabilistic estimate when non-nutritional ingredient declarations are absent, coupled with mathematical explainability. The UI will explicitly distinguish *"Official Nutri-Score Calculation (2023 Technical Specification)"* from *"NutriScan AI Model Prediction (Inductive Multiclass Ensemble)"*.

---

## 3. Feature Engineering & Preprocessing Pipeline

### 3.1 Data Cleaning & Outlier Mitigation
1. **Filtering & Deduplication:** Discard records lacking barcodes, product titles, or core macronutrients (`fat`, `carbs`, `proteins`, `energy`).
2. **IQR Outlier Truncation:** Clip extreme physiological impossibilities (e.g., $sugars\_100g > 100g$ or $energy\_100g > 3700 kJ$) using interquartile range boundaries:
   $$\text{Lower} = Q_1 - 1.5 \times \text{IQR}, \quad \text{Upper} = Q_3 + 1.5 \times \text{IQR}$$
3. **Median Imputation within Category:** Impute sparse micronutrients (`fiber_100g`, `sodium_100g`) using the median value of the corresponding `pnns_groups_2` category to preserve distributional integrity.

### 3.2 Engineered Nutritional Ratios
To capture non-linear metabolic relationships, domain-specific nutritional ratios are derived:
- **Sugar-to-Carbohydrate Ratio:**
  $$R_{\text{sugar}} = \frac{\text{sugars\_100g}}{\text{carbohydrates\_100g} + \epsilon}$$
- **Protein-to-Calorie Ratio:**
  $$R_{\text{protein}} = \frac{\text{proteins\_100g} \times 4}{\text{energy\_kcal\_100g} + \epsilon}$$
- **Saturated Fat Fraction:**
  $$R_{\text{sat\_fat}} = \frac{\text{saturated-fat\_100g}}{\text{fat\_100g} + \epsilon}$$
- **Energy Density Indicator:** Total caloric mass concentration per gram.

### 3.3 Scaling & Transformation Pipeline
- **Distance & Linear Estimators (SVM, KNN, Logistic Regression, Naive Bayes):** Scaled using `StandardScaler` ($\mu = 0, \sigma = 1$).
- **Tree-Based Ensembles (Decision Trees, Random Forest, AdaBoost):** Raw unscaled continuous features are ingested to preserve natural threshold interpretability.

---

## 4. Multiclass Nutritional Risk Classification

### 4.1 Baseline & Individual Classifiers

#### 1. Multinomial Logistic Regression
- **Mathematical Basis:** Softmax parameterized linear hypothesis:
  $$P(Y = k \mid \mathbf{x}) = \frac{e^{\mathbf{w}_k^T \mathbf{x} + b_k}}{\sum_{j=1}^K e^{\mathbf{w}_j^T \mathbf{x} + b_j}}$$
- **Hyperparameter Grid:**
  - `C`: $[0.01, 0.1, 1.0, 10.0, 100.0]$
  - `penalty`: `['l1', 'l2', 'elasticnet']`
  - `solver`: `['saga', 'lbfgs']`
  - `max_iter`: $1000$

#### 2. Decision Tree Classifier (CART)
- **Mathematical Basis:** Recursive binary splitting minimizing Gini impurity or Shannon Entropy:
  $$\text{Gini}(t) = 1 - \sum_{i=1}^K p(i \mid t)^2$$
- **Hyperparameter Grid:**
  - `criterion`: `['gini', 'entropy']`
  - `max_depth`: $[5, 10, 15, 20, \text{None}]$
  - `min_samples_split`: $[2, 5, 10]$
  - `min_samples_leaf`: $[1, 2, 4]$

#### 3. Support Vector Machine (SVM)
- **Mathematical Basis:** Maximum margin hyperplane separation in reproducing kernel Hilbert spaces (RKHS) using One-vs-Rest (OvR):
  $$\min_{\mathbf{w}, b, \xi} \frac{1}{2} \|\mathbf{w}\|^2 + C \sum_{i=1}^N \xi_i \quad \text{s.t.} \quad y_i(\mathbf{w}^T \phi(\mathbf{x}_i) + b) \ge 1 - \xi_i$$
- **Hyperparameter Grid:**
  - `C`: $[0.1, 1.0, 10.0]$
  - `kernel`: `['rbf', 'linear']`
  - `gamma`: `['scale', 'auto']`

#### 4. K-Nearest Neighbors (KNN)
- **Mathematical Basis:** Instance-based non-parametric voting across Euclidean or Manhattan metric distance:
  $$d(\mathbf{u}, \mathbf{v}) = \left( \sum_{i=1}^D |u_i - v_i|^p \right)^{1/p}$$
- **Hyperparameter Grid:**
  - `n_neighbors`: $[3, 5, 7, 11, 15]$
  - `weights`: `['uniform', 'distance']`
  - `metric`: `['euclidean', 'manhattan']`

#### 5. Gaussian Naive Bayes
- **Mathematical Basis:** Maximum a posteriori decision rule under conditional independence assumption:
  $$P(Y = k \mid \mathbf{x}) \propto P(Y = k) \prod_{j=1}^D \frac{1}{\sqrt{2\pi\sigma_{kj}^2}} \exp\left( -\frac{(x_j - \mu_{kj})^2}{2\sigma_{kj}^2} \right)$$
- **Hyperparameter Grid:**
  - `var_smoothing`: $[10^{-9}, 10^{-8}, 10^{-7}]$

#### 6. Random Forest Classifier
- **Mathematical Basis:** Bagging ensemble of $B$ decorrelated decision trees with random feature subsampling ($\sqrt{D}$):
  $$\hat{C}_{\text{rf}}(\mathbf{x}) = \text{majority\_vote} \left\{ T_b(\mathbf{x}) \right\}_{b=1}^B$$
- **Hyperparameter Grid:**
  - `n_estimators`: $[100, 200, 300]$
  - `max_depth`: $[10, 15, 25, \text{None}]$
  - `max_features`: `['sqrt', 'log2']`
  - `class_weight`: `['balanced', None]`

---

### 4.2 Advanced Ensemble Learning Paradigms

#### 7. Voting Classifier (Heterogeneous Majority & Soft Ensemble)
- **Architecture:** Combines Logistic Regression, Random Forest, and Support Vector Machine.
- **Formulation:** Evaluates both *Hard Voting* (simple majority of discrete class labels) and *Soft Voting* (argmax of weighted predicted probabilities):
  $$\hat{y} = \arg\max_k \sum_{m=1}^M w_m P_m(Y = k \mid \mathbf{x})$$

#### 8. Stacking Classifier (Multi-Layer Ensemble)
- **Architecture:**
  - **Base Estimators (Level 0):** Random Forest, SVM (RBF), K-Nearest Neighbors, and Logistic Regression.
  - **Meta-Learner (Level 1):** Regularized Logistic Regression with cross-validated out-of-fold probability predictions:
    $$\mathbf{z}_i = \left[ \hat{P}_{\text{RF}}(\mathbf{x}_i), \hat{P}_{\text{SVM}}(\mathbf{x}_i), \hat{P}_{\text{KNN}}(\mathbf{x}_i), \hat{P}_{\text{LR}}(\mathbf{x}_i) \right], \quad \hat{y}_i = \text{MetaLearner}(\mathbf{z}_i)$$

#### 9. AdaBoost (Adaptive Boosting)
- **Mathematical Basis:** Sequential stage-wise additive modeling with exponential loss optimization:
  $$F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \alpha_m h_m(\mathbf{x}), \quad \alpha_m = \frac{1}{2} \ln \left( \frac{1 - \epsilon_m}{\epsilon_m} \right)$$
- **Hyperparameter Grid:**
  - `n_estimators`: $[50, 100, 200]$
  - `learning_rate`: $[0.01, 0.1, 1.0]$
  - `estimator`: `DecisionTreeClassifier(max_depth=1)` (Decision Stumps)

---

## 5. Nutritional Value Regression Analysis

### 5.1 Objective: Estimation & Label-Consistency Anomaly Screening
In packaged food nutritional science, total caloric energy density ($kcal/100g$) is biochemically determined by macronutrient mass via the Atwater general factor system:
$$\text{Caloric Energy} \approx 4 \times \text{Carbohydrates} + 4 \times \text{Protein} + 9 \times \text{Fat} + 2 \times \text{Dietary Fiber} \ (+ \ 7 \times \text{Alcohol})$$

Consequently, nutritional regression in NutriScan AI is framed explicitly as an **Estimation and Label-Consistency Anomaly Screening Experiment**, rather than an unconstrained biological discovery model:
1. **Nutritional Label-Consistency Anomaly Screening:** By comparing manufacturer-declared calories $y_i$ with the regression-predicted estimate $\hat{y}_i$, the system flags anomalous label profiles. An anomaly flag ($|y_i - \hat{y}_i| > \tau$) indicates a divergence between declared energy and empirical macronutrient thermodynamics.
2. **Taxonomy of Discrepancies:** When an anomaly is detected, the system categorizes four distinct plausible causes rather than making premature regulatory assumptions:
   - *Optical Character Recognition (OCR) Artifacts:* Transposed digits, dropped decimal points (e.g. $1.5\text{g}$ scanned as $15\text{g}$), or obscured label text.
   - *Statutory Rounding Differences:* Legitimate rounding variations permitted under food labelling regulations (e.g. EU FIC Regulation 1169/2011 / US FDA rounding rules where nutrients $<0.5\text{g}$ round to $0\text{g}$, and energy rounds to the nearest $1\text{ kcal}$ or $5\text{ kcal}$).
   - *Database Transmission / Aggregation Errors:* Typographical errors in crowdsourced Open Food Facts records.
   - *Genuine Formulation Discrepancies:* Atypical food matrices, unlisted polyols/sugar alcohols ($2.4\text{ kcal/g}$), organic acids ($3\text{ kcal/g}$), or incorrect manufacturer declarations.
3. **Strict Compliance Claim Guardrail:** An ML prediction residual or anomaly threshold **never** constitutes a definitive finding of statutory non-compliance or legal misbranding. It is presented strictly as an automated **screening flag** indicating that manual label verification is recommended.
4. **Missing Value Imputation:** When packaging labels are partially torn, obscured, or corrupted during OCR capture, the regression pipeline imputes unstated energy density based on verified macronutrient declarations.

### 5.2 Target Leakage Prevention
To prevent trivial target leakage, all energy-derived columns (`energy-kj_100g`, `energy-from-fat`, `energy_serving`) and normalized caloric ratios (`protein_to_calorie_ratio`, `fat_to_calorie_ratio`) are strictly excluded from the regression feature matrix $\mathbf{X}_{\text{reg}}$. Inputs are restricted strictly to: `proteins_100g`, `carbohydrates_100g`, `sugars_100g`, `fat_100g`, `saturated_fat_100g`, `fiber_100g`, `sodium_100g`, and nutrient-to-nutrient interaction ratios (`sugar_to_carb_ratio`, `sat_fat_to_total_fat_ratio`).

### 5.3 Anomaly Threshold Calibration without Test-Set Leakage
To ensure rigorous scientific validity:
- The anomaly screening threshold $\tau$ (e.g. $3\sigma_{\text{residual}}$ or the 99th percentile of absolute residuals $|\mathbf{e}_{\text{val}}|$) is **fitted exclusively on the validation set** during cross-validation.
- The independent test set is evaluated out-of-sample without any threshold recalibration, guaranteeing **zero test-set leakage**.

### 5.4 Evaluated Regressors
1. **Ridge Regression ($L_2$ Regularized):**
   $$\min_{\mathbf{w}} \|\mathbf{y} - \mathbf{X}\mathbf{w}\|_2^2 + \alpha \|\mathbf{w}\|_2^2$$
2. **Lasso Regression ($L_1$ Regularized & Feature Sparsity):**
   $$\min_{\mathbf{w}} \frac{1}{2N} \|\mathbf{y} - \mathbf{X}\mathbf{w}\|_2^2 + \alpha \|\mathbf{w}\|_1$$
3. **Random Forest Regressor:** Non-linear ensemble capturing complex nutrient interactions and moisture mass variations.

### 5.5 Evaluation Metrics
- Root Mean Squared Error (RMSE): $\sqrt{\frac{1}{N} \sum_{i=1}^N (y_i - \hat{y}_i)^2}$
- Mean Absolute Error (MAE): $\frac{1}{N} \sum_{i=1}^N |y_i - \hat{y}_i|$
- Coefficient of Determination ($R^2$): $1 - \frac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}$

---

## 6. Unsupervised Nutritional Clustering & Segmentation

### 6.1 Objective
Discover intrinsic, unlabeled dietary clusters within packaged food items based on continuous nutritional profiles: $[\text{energy}, \text{fat}, \text{saturated\_fat}, \text{sugars}, \text{proteins}, \text{sodium}]$.

### 6.2 Algorithmic Formulation (K-Means)
Minimizes the within-cluster sum of squares (inertia):
$$\arg\min_{\mathbf{S}} \sum_{k=1}^K \sum_{\mathbf{x} \in S_k} \|\mathbf{x} - \boldsymbol{\mu}_k\|^2$$

### 6.3 Diagnostic Metrics for Optimal Cluster Count ($k$)
1. **Elbow Method:** Plot of inertia across $k \in [2, 15]$ to locate the inflection point.
2. **Silhouette Coefficient:** Measures cohesion versus separation ($s(i) \in [-1, 1]$):
   $$s(i) = \frac{b(i) - a(i)}{\max(a(i), b(i))}$$
3. **Davies-Bouldin Index:** Ratio of within-cluster scatter to between-cluster separation (lower is superior).

### 6.4 Expected Emergent Nutritional Archetypes
- **Cluster 1 (Nutrient-Dense Staples):** High protein, high fiber, low simple sugar.
- **Cluster 2 (High-Energy Confectionery):** Elevated simple sugars and saturated fats, minimal fiber.
- **Cluster 3 (Savory Processed Foods):** High sodium and total lipids, moderate carbohydrate density.
- **Cluster 4 (Hydration & Dilute Beverages):** Low caloric density, high water mass, variable sugars.

---

## 7. Explainable AI (XAI) Framework – SHAP

### 7.1 Game-Theoretic Foundations
To provide transparent, defensible explanations for college evaluation and research publication, NutriScan AI implements SHAP (SHapley Additive exPlanations) grounded in cooperative game theory.

The unique additive feature attribution method satisfying *Local Accuracy*, *Missingness*, and *Consistency* assigns each nutritional attribute $i$ an attribution value $\phi_i$:

$$\phi_i(x) = \sum_{S \subseteq F \setminus \{i\}} \frac{|S|!(|F| - |S| - 1)!}{|F|!} \left[ f_x(S \cup \{i\}) - f_x(S) \right]$$

### 7.2 Implementations
- **TreeExplainer:** High-speed, exact polynomial-time calculation for Random Forest and Decision Tree models.
- **KernelExplainer:** Model-agnostic weighted linear regression surrogate for SVM and Stacking ensembles.

### 7.3 Frontend Artifacts Generated
1. **SHAP Waterfall Plot:** Displays the base expected value $E[f(x)]$ and demonstrates how each individual feature pushes the log-odds toward higher or lower NutriScore grades.
2. **Global Feature Importance Bar:** Ranks overall feature influence across the entire dataset ($\frac{1}{N}\sum |\phi_i^{(j)}|$).
3. **Plain-Language Explanations:** Automated generation of explanatory text (e.g., *"Sugar (+18.4g) increased the predicted risk grade by 1.4 units, while Fiber (-5.2g) mitigated the score by 0.6 units"*).

---

## 8. Product Recommendation: Production Engine vs. Academic Search Experiment

### 8.1 Production Recommendation Architecture: Multi-Criteria Filtering & Ranking
In a real-world packaged food catalog, product discovery requires instant responsiveness and strict user threshold enforcement. The primary production recommendation engine implements **Nutritional Multi-Criteria Filtering and Pareto-Optimized Distance Ranking**:
1. **Hard Constraint Filtering:**
   - $\text{Category}(P) = \text{Category}(P_{\text{ref}})$ (or specified compatible sub-categories).
   - $\text{Sugar}(P) \le \text{MaxSugar}_{\text{user}}$
   - $\text{Sodium}(P) \le \text{MaxSodium}_{\text{user}}$
   - $\text{Protein}(P) \ge \text{MinProtein}_{\text{user}}$
   - $\text{NutriScoreGrade}(P) < \text{NutriScoreGrade}(P_{\text{ref}})$ (strictly superior nutritional tier).
2. **Multi-Criteria Distance Ranking:**
   Candidates passing hard filters are ranked by a weighted nutritional improvement distance metric $D(P, P_{\text{target}})$ toward an ideal nutritional profile, guaranteeing sub-millisecond query execution over indexed PostgreSQL records.

### 8.2 Academic Graph Search Experiment (A*, UCS, Greedy Best-First)
To satisfy university AIML major project requirements and viva examination criteria, NutriScan AI implements graph search algorithms as an **isolated academic research experiment** accessible via `SearchAlgorithmInspector.tsx`:

#### Graph Formulation & Edge Definition
- **Graph Nodes:** Packaged food products $P_i \in \mathcal{P}$ defined by their continuous normalized nutritional vectors $\mathbf{v}(P_i)$.
- **Graph Edges:** An undirected edge $e(P_i, P_j)$ exists between two products if and only if they share a taxonomic category relationship (e.g., identical `pnns_groups_2` sub-category or sibling sub-categories within `pnns_groups_1`).
- **Edge Weight (Step Cost $c(P_i, P_j)$):** Quantifies consumer category and brand switching friction:
  $$c(P_i, P_j) = w_{\text{cat}} \cdot d_{\text{tax}}(P_i, P_j) + w_{\text{brand}} \cdot \mathbb{I}(\text{Brand}(P_i) \neq \text{Brand}(P_j))$$
- **Path Cost $g(n)$:** Cumulative transition friction from reference product $P_0$ along the traversal path to candidate $P_n$.

#### Heuristic Admissibility Reassessment & Limitations
- **Heuristic Function $h(n)$:** Euclidean distance in normalized nutritional space to an ideal Grade A target vector $\mathbf{v}^*$:
  $$h(n) = \|\mathbf{v}(P_n) - \mathbf{v}^*\|_2$$
- **Theoretical Limitation:** In continuous geometric Euclidean space, straight-line distance is guaranteed to be admissible ($h(n) \le h^*(n)$). However, in a **discrete product catalog with non-Euclidean category transition costs**, establishing a formal proof of strict mathematical admissibility is challenging without artificial scaling coefficients, because the discrete graph topology does not permit continuous straight-line transitions between arbitrary discrete products.
- **Architectural Conclusion:** Because strict admissibility cannot be mathematically guaranteed across arbitrary discrete catalog distributions, A* search is deployed as an **academic exploratory experiment** to benchmark path costs and candidate expansions against **Uniform Cost Search (UCS, $h=0$)** and **Greedy Best-First Search ($f=h$)**, while the production user-facing recommendations rely on robust Multi-Criteria Filtering and Ranking.

---

## 9. Experimental Evaluation Protocol & Cross-Validation

### 9.1 Data Splitting Strategy
- **Holdout Split:** 80% Training Set, 20% Independent Test Set.
- **Stratification:** Splits are strictly stratified by the multiclass target `nutriscore_grade` to maintain identical class distributions.

### 9.2 Cross-Validation & Hyperparameter Tuning
- **5-Fold Stratified K-Fold:** Executed on the 80% training set for all hyperparameter tuning.
- **GridSearchCV / HalvingGridSearchCV:** Exhaustive exploration across predefined parameter grids.

### 9.3 Evaluation Metrics Matrix
For multiclass evaluation, macro-averaged metrics are recorded:
- **Macro Precision:** $\frac{1}{K} \sum_{k=1}^K \frac{TP_k}{TP_k + FP_k}$
- **Macro Recall:** $\frac{1}{K} \sum_{k=1}^K \frac{TP_k}{TP_k + FN_k}$
- **Macro F1-Score:** $\frac{1}{K} \sum_{k=1}^K 2 \times \frac{\text{Precision}_k \times \text{Recall}_k}{\text{Precision}_k + \text{Recall}_k}$
- **Multi-Class ROC-AUC (One-vs-Rest):** Macro-averaged area under the receiver operating characteristic curve.
- **Confusion Matrix:** Normalized $5 \times 5$ contingency table tracking misclassifications between adjacent grades (e.g., Grade B classified as Grade C).

---

## 10. Model Selection & Production Deployment Criteria

The production model selected for live deployment must satisfy three criteria:
1. **F1-Macro Score:** Must attain the highest macro F1-score on the independent 20% test holdout set.
2. **Computational Inference Latency:** Batch prediction must execute in $< 50\text{ms}$ on CPU to ensure responsive web interactions.
3. **SHAP TreeExplainer Compatibility:** Preferred models support high-speed tree-based SHAP calculation without requiring costly sampling approximations.

*Expected Top Production Candidate:* **Random Forest Classifier** or **Stacking Ensemble with Tree Base-Estimators**.

---

## 11. Model Serialization & Experiment Tracking Database

### 11.1 Serialization Protocol
Models are serialized using `joblib` with LZ4 compression to ensure compact storage and rapid deserialization:
- Model Binary: `models/classifier_random_forest_v1.0.0.joblib`
- Scaler / Preprocessing Pipeline: `models/pipeline_scaler_v1.0.0.joblib`

### 11.2 PostgreSQL Experiment Registry (`ml_experiments`)
Every executed experiment is automatically recorded in the database schema:

```sql
INSERT INTO ml_experiments (
    experiment_name, algorithm, task_type, dataset_name, dataset_version,
    hyperparameters, accuracy, precision_score, recall, f1_score, roc_auc,
    confusion_matrix, cv_results, training_samples, test_samples,
    training_duration_seconds, model_file_path, is_production_model
) VALUES (...);
```

---

## 12. Deterministic Expert System Rules Engine

To bridge statistical machine learning with regulatory health mandates, NutriScan AI couples ML predictions with a deterministic expert rule engine:

```
+-------------------------------------------------------------------------------------------------------------------------+
|                                              DETERMINISTIC RULE ENGINE                                                  |
+-------------------------------------------------------------------------------------------------------------------------+
| RULE-01: HIGH SUGAR        | sugar_100g > 22.5g (solids) or > 11.25g (liquids) | Warning (UK FSA / WHO Europe 2023)     |
| RULE-02: HIGH SODIUM       | sodium_100g > 600mg (salt > 1.5g per 100g)        | Warning (UK FSA / WHO Sodium Benchmark)|
| RULE-03: HIGH SAT FAT      | saturated_fat_100g > 5.0g (solids) or > 2.5g (liq)| Warning (UK FSA Traffic Light Guidance)|
| RULE-04: TRANS FAT ALERT   | trans_fat > 2% by mass of total oils/fats         | Alert (FSSAI 2021 Regulations / WHO)   |
| RULE-05: ALLERGEN DETECTED | Regex match on statutory 14 allergens             | Critical Notice (EU FIC No 1169/2011)  |
| RULE-06: SWEETENER DETECTED| Presence of approved non-nutritive sweeteners     | Informational Notice (FSSAI / EFSA)    |
| RULE-07: LABEL DATA GAPS   | data_completeness_score < 0.60                    | Internal Data-Quality Heuristic        |
+-------------------------------------------------------------------------------------------------------------------------+
```

### Detailed Rule Specifications
1. **`RULE-01 (HIGH_SUGAR)`:** UK FSA Front-of-Pack Traffic Light threshold ($>22.5\text{g}/100\text{g}$ for solids, $>11.25\text{g}/100\text{ml}$ for liquids). Alerts consumer to high free sugar concentration.
2. **`RULE-02 (HIGH_SODIUM)`:** UK FSA & WHO benchmark ($>600\text{mg}$ sodium or $>1.5\text{g}$ salt per 100g solids; $>300\text{mg}$ sodium per 100ml liquids).
3. **`RULE-03 (HIGH_SAT_FAT)`:** UK FSA threshold ($>5.0\text{g}/100\text{g}$ for solids; $>2.5\text{g}/100\text{ml}$ for liquids). Excludes 100% culinary vegetable oils.
4. **`RULE-04 (TRANS_FAT_ALERT)`:** Food Safety and Standards (Prohibition and Restrictions on Sales) Second Amendment Regulations, 2021 (effective Jan 1, 2022): Limits trans fatty acids to **not more than 2% by mass of total oils/fats** present in the product ($\frac{\text{trans\_fat}}{\text{total\_fat}} > 0.02$). Applies to all foods containing added fats/oils; does not use an arbitrary universal $0.1\text{g}/100\text{g}$ food mass rule.
5. **`RULE-05 (ALLERGEN_DETECTED)`:** EU FIC Regulation 1169/2011 & US FALCPA statutory list (Gluten, Crustaceans, Eggs, Fish, Peanuts, Soy, Milk, Nuts, Celery, Mustard, Sesame, Sulphites, Lupin, Molluscs).
6. **`RULE-06 (SWEETENER_DETECTED)`:** Informational declaration under FSSAI Labelling Regulations and EFSA Regulation (EC) No 1333/2008 for approved intense non-nutritive sweeteners (INS 950 Acesulfame K, INS 951 Aspartame, INS 954 Saccharin, INS 955 Sucralose, INS 960 Steviol). Displays neutral dietary awareness information for consumer management, avoiding implying established toxicity or safety risk.
7. **`RULE-07 (LABEL_DATA_GAPS)`:** Project-defined internal engineering heuristic ($<60\%$ expected nutritional fields declared) derived from Codex Alimentarius CAC/GL 2-1985 guidelines, notifying the user of partial label declarations.

---

## 13. Authoritative Technical & Regulatory References

1. **Nutri-Score General Foods Algorithm (2022 Update):** Scientific Committee of the Nutri-Score. (2022). *Update of the Nutri-Score algorithm for general foods and added fats: Report from the Scientific Committee of the Nutri-Score*. Santé Publique France.
2. **Nutri-Score Beverages Algorithm (2023 Update):** Scientific Committee of the Nutri-Score. (2023). *Update of the Nutri-Score algorithm for beverages: Report from the Scientific Committee of the Nutri-Score*. Santé Publique France.
3. **Nutri-Score Technical Usage Regulation:** Santé Publique France. (2023). *Règlement d'usage de la marque collective Nutri-Score*.
4. **Foundational FSA Nutrient Profiling Model:** Rayner, M., Scarborough, P., & Boxer, A. (2005). *Nutrient Profiles: Development of Final Model*. British Food Standards Agency (FSA), Oxford University.
5. **Trans-Fat Regulatory Standard:** Food Safety and Standards Authority of India (FSSAI). (2021). *Food Safety and Standards (Prohibition and Restrictions on Sales) Second Amendment Regulations, 2021* (limiting trans fatty acids to $\le 2\%$ by mass of total oils/fats effective Jan 1, 2022).
6. **WHO Sodium & Sugar Benchmarks:** World Health Organization. (2021). *WHO Global Sodium Benchmarks for Different Food Categories*; WHO Regional Office for Europe. (2023). *WHO European Regional Nutrient Profile Model (2nd edition)*.
7. **Statutory Allergen Regulations:** Regulation (EU) No 1169/2011 of the European Parliament and of the Council on the provision of food information to consumers (EU FIC Annex II: 14 statutory allergens); US FDA Food Allergen Labeling and Consumer Protection Act (FALCPA 2004) and FASTER Act of 2021.
8. **Explainable AI (SHAP):** Lundberg, S. M., & Lee, S. I. (2017). A unified approach to interpreting model predictions. *Advances in Neural Information Processing Systems (NeurIPS 2017)*, 30, 4765-4774.
9. **Atwater General Factor System:** Merrill, A. L., & Watt, B. K. (1955). *Energy value of foods: basis and derivation*. United States Department of Agriculture (USDA) Handbook No. 74.
