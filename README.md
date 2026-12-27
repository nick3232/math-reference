# Math Reference

A mobile-first interactive mathematical reference library built with HTML, CSS, and vanilla JavaScript. Includes thirty concepts: Sigmoid Function, Normal Distribution, Graph Theory, Compound Interest, Derivatives, Probability & Coin Flips, Trigonometric Functions, Exponential Growth & Decay, Logarithmic Functions, Binomial Distribution, Unit Circle, Integration & Riemann Sums, Vector Addition, Linear Regression, Bayes' Theorem, Logistic Growth, Portfolio Drawdown, Expected Value, Function Transformations, Loan Amortization, Dot Product, Determinant & Area, Polar Coordinates, Inflation & Purchasing Power, Shortest Path, Pythagorean Theorem, Combinatorial Explosion, Slope & Intercept, Solving Linear Equations, and Expanding & Factoring. No dependencies or build step.

## Run locally

From this directory, run:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Serve over HTTP rather than opening HTML files directly because the application uses JavaScript modules.

## GitHub Pages

Push the site to GitHub. In **Settings → Pages**, select **Deploy from a branch**, choose the desired branch and **/ (root)**, and save. All asset and navigation paths are relative, supporting repository-based Pages URLs. No workflow or build action is required.

## Structure

- `index.html`: library entry point.
- `concept.html`: reusable concept-page entry point; `?concept=sigmoid`, `normal`, `graph`, `interest`, `derivatives`, `coins`, `trigonometric`, `exponential`, `logarithmic`, `binomial`, `unit-circle`, `integration`, `vectors`, `regression`, `bayes`, `logistic`, `portfolio`, `expected-value`, `transformations`, `amortization`, `dot-product`, `determinant`, `polar`, `inflation`, `shortest-path`, `pythagorean`, `combinatorial-explosion`, `slope-intercept`, `solving-linear-equations`, or `expanding-factoring` selects the concept.
- `assets/styles.css`: responsive layouts, visualization styling, and automatic system light/dark themes.
- `assets/app.js`: concept metadata, shared layout, search/category filtering, controls, SVG graphs, and network editor.
- `assets/extra-concepts.js`: metadata and visualizations for compound interest, derivatives, and coin flips.
- `assets/wave-concepts.js`: metadata and visualizations for trigonometric, exponential, logarithmic, binomial, and unit-circle concepts.
- `assets/applied-concepts.js`: metadata and visualizations for integration, vectors, regression, Bayesian updating, and logistic populations.
- `assets/touch.js`: scoped SVG handle touch handling plus centralized direction-aware range gestures. Native inputs retain their appearance, constraints, labels, and keyboard accessibility.
- `assets/portfolio.js`: Portfolio Drawdown metadata and two-series visualization; `assets/portfolio-model.js` contains the monthly simulation.
- `assets/expected-value.js`: outcome editor, probability markers, expected-value summary, and collapsible breakdown; `assets/expected-value-model.js` normalizes weights and calculates full-precision contributions.
- `assets/transformations.js`: function selector, stable transformation graph, and dynamic equations; `assets/transformations-model.js` contains base functions, transformed evaluations, and equation formatting.
- `assets/amortization.js`: loan summaries, balance graph, and selected-year payment breakdown; `assets/amortization-model.js` calculates fixed monthly payments and annual/monthly schedules.
- `assets/dot-product.js`: unit-vector diagram, shortcut angles, and live component/geometric calculations; `assets/dot-product-model.js` computes the unit-vector dot product with exact cardinal-angle cleanup.
- `assets/shortest-path.js`: fixed weighted network, destination buttons, stored configuration cycle, and primary/alternative route presentation; `assets/shortest-path-model.js` computes shortest routes with Dijkstra and predecessor reconstruction.
- `assets/pythagorean.js`: right triangle, external squares, area comparison and live calculation.
- `assets/explosion.js` and `assets/explosion-model.js`: exact sequence counts, adaptive branching tree and exhaustive search estimates.
- `assets/slope.js` and `assets/slope-model.js`: slope-intercept form, rise and run, and signed contributions.
- `assets/solving.js` and `assets/solving-model.js`: guided inverse operations and a two-sided balance scale.
- `assets/factoring.js` and `assets/factoring-model.js`: binomial products, rectangle partitions and proportional area bars.
- `assets/inflation.js`: fixed-scale purchasing-power chart, selected-year marker, readouts and live calculation; `assets/inflation-model.js` contains reciprocal purchasing-power and future-cost calculations.
- `assets/polar.js`: polar-to-Cartesian model and fixed square polar grid, shared sliders, angle shortcuts, and live coordinate conversion.
- `assets/determinant.js`: unit-column parallelogram, orientation/area readouts, shortcuts and live calculation; `assets/determinant-model.js` computes signed determinants and geometric areas.
- `assets/charts.js`: shared responsive SVG coordinates, tick formatters, clipping, paths, metrics, and control initialization.
- `assets/math.js`: mathematical functions and graph export helpers.
- `tests/math.test.mjs`: dependency-free numerical and graph data checks (Node.js 22+).
- `tests/slider_touch_smoke.py`: vertical scroll protection, continuous horizontal adjustments, taps, keyboard/mouse interaction, and optional exact baseline checks for graph markup and range constraints.
- `tests/browser_smoke.py`: regression browser checks for the original six concepts and all thirty mobile page layouts.
- `tests/applied_concepts_smoke.py`: Batch 4 calculations, edge states, regression mouse/touch dragging and keyboard editing, and four viewport widths in both themes.
- `tests/new_concepts_smoke.py`: the Batch 3 visualizations, all-concept search/navigation, touch controls, and circle geometry; uses the same optional Playwright tooling.

To add a concept, extend the appropriate concept module’s metadata and initializer and register it in `app.js`. Reuse `charts.js` for Cartesian plots; specialized geometry such as the unit circle uses its own SVG coordinate system. Shared navigation, cards, information sections, and styling come from the common template.

## Interaction

Function controls update immediately. Normal shading shows μ ± σ (approximately 68.27% probability). Plots use an x range of −10 to 10; normal density scales vertically with σ.

The network is a simple undirected graph. Drag vertices, or focus a vertex and use arrow keys. Select a vertex or edge and choose **Remove selected**. Removing a vertex also removes its incident edges. Add edges using the vertex selectors; loops and duplicate edges are rejected. Randomize replaces the network. Changes are session-only and reset on reload.

Compound Interest uses annual compounding, principal $100–$100,000, annual rate 0%–15%, and time 1–50 years. Annual balance points are joined by line segments; principal and earned interest use distinct shading. Rates are constant and exclude contributions, fees, and taxes. Values use USD formatting.

Derivatives shows f(x) = x² with f′(x) = 2x. Move the x slider from −5 to 5 to update the point, tangent, value, and slope. Direct point dragging is not implemented.

Probability & Coin Flips uses independent pseudorandom fair flips (`Math.random`). Batch controls add 1, 10, or 100 trials, recording the running proportion after every flip. The empty state shows an undefined experimental percentage; reset clears all results. The law of large numbers describes a long-run tendency, not a guarantee for an individual run. Histories are session-only. The chart samples long histories to keep the SVG lightweight (all trials remain in the numerical counts and history).

Trigonometric Functions plots sine (solid) and cosine (dashed) on −2π to 2π with fixed vertical limits so amplitude changes remain visible. Amplitude ranges from 0.1–3, frequency multiplier from 0.5–4, and the phase control expresses C in multiples of π from −2π to 2π. Independent checkboxes can hide either curve. Period is 2π/B and horizontal displacement is −C/B.

Exponential Growth & Decay plots y = Ae^(kx), with A = 1–100, k = −1–1, and time horizon 1–20. The vertical scale adapts, k = 0 is constant, and positive/negative k shows doubling time/half-life. Large or tiny values use scientific notation. Time units are abstract and consistent with k.

Logarithmic Functions supports bases 2, e, and 10 only, so invalid bases cannot be selected. Domain upper bound ranges from 2–20. Logarithmically spaced samples resolve the positive-domain curve near x = 0; (1, 0) is highlighted. A finite plot clips the curve below y = −5; the mathematical function continues toward −∞ at zero.

Binomial Distribution supports 1–50 trials and probabilities from 0–1. The outcome slider’s upper bound follows n and clamps k when n decreases. Bars use distinct fill and outline for the selected outcome. Probabilities, mean, and standard deviation include exact degenerate endpoint cases p = 0 and p = 1; interior probabilities use floating-point multiplicative binomial coefficients. On narrow screens with n = 50, select individual outcomes with the slider rather than tiny bars.

Unit Circle supports 0°–360°, displays radians alongside sine/cosine, and allows mouse or touch dragging of the point. Equal SVG coordinate scales preserve a circular shape at all viewport sizes. The slider provides keyboard access and one-degree precision. Cardinal-angle numerical noise is removed from displayed coordinates.

Pages reuse the existing categories and collapsed explanation template; Vector Addition introduces the Linear Algebra category. Related concepts become links only when the target exists. Equations remain visible in compact blocks, with independent expressions separated by layout gaps. Copy controls have been removed; ordinary browser text selection remains available. There are no site dependencies or build steps.

Integration & Riemann Sums uses x², 1–100 rectangles, and left/right/midpoint sampling. Lower bounds range −5–4 and upper bounds −4–5 in steps of 0.1. Moving a bound through the other moves the other bound by 0.1 to retain a < b. The exact area is (b³−a³)/3 and the signed approximation error is approximate minus exact. No individual rectangle labels are drawn.

Vector Addition uses magnitudes 0–10 and directions 0°–360°. The graph has equal x/y scaling and shows A, B, the resultant R, and a dashed copy of B starting at A’s tip. Components, resultant length, and direction update with sliders. A zero resultant’s direction is undefined. Direct endpoint dragging is not implemented.

Linear Regression starts with ten deterministic points in a 0–10 plot. Drag with mouse/touch, or focus a point with Tab and use arrow keys (0.1 increments). Editing is limited to 0.05–9.95 with 0.01 drag precision. New sample generates new y values; Reset restores the original dataset. Optional residuals are vertical distances to the fitted line. Centered least-squares sums calculate slope/intercept, Pearson r, and R² = r². Tiny x variance (sum of squared deviations ≤ 1e−10) makes the fit unavailable; constant y permits a horizontal line but leaves r and R² undefined. Edits are session-only.

Bayes’ Theorem models a screening test with prior, sensitivity, and specificity each adjustable over 0–100%. The first two bars use the entire population as their denominator; the final bar normalizes to positive tests only. True- and false-positive metrics remain shares of the overall population. If the probability of a positive result is zero, the posterior is explicitly undefined. This is a simplified educational screening model.

Logistic Growth uses positive initial populations 1–1,000, carrying capacities 100–10,000, intrinsic rates 0–1, and horizons 1–100. It shows the capacity reference and final population. Rate zero or P₀ = K is constant; P₀ > K declines toward capacity. The optional unrestricted-exponential comparison is not included; the existing Exponential Growth & Decay page is linked for comparison.

Portfolio Drawdown models end-of-month withdrawals after a monthly return of r/12. Controls: starting portfolio $100,000–$2,000,000 (step $25,000, default $500,000), annual return 0%–12% (step 0.5%, default 6%), monthly withdrawal $0–$10,000 (step $250, default $3,000), and horizon 5–50 years (default 30). Reset restores all defaults. Both dollar-denominated series include month zero and every subsequent month on the same vertical scale. Withdrawals are capped at available funds; balances remain zero and withdrawals stop after depletion. Depletion timing is calculated monthly and displayed in years to two decimals. No intermediate results are rounded; displayed readouts round to whole dollars. With the defaults, the portfolio depletes in month 360 with a partial final withdrawal. This constant-return illustration excludes inflation, taxes, fees, and market volatility; it is not a forecast. Sequence-of-returns risk is explained without simulating variable returns.

Expected Value supports 2–6 outcomes with finite numeric values and nonnegative decimal relative weights. The page starts with values −10, 0, 20 and relative weights 25, 35, 40 (expected value 5.50). Reset restores these three outcomes. Coin-toss and fair-die examples appear in the collapsed explanation rather than as interactive presets. Probabilities are normalized without rounding before calculation. Empty or invalid edits and all-zero weights show an undefined state; negative weights are clamped to zero. Duplicate values share a combined probability marker while their individual contributions remain separate. The dashed vertical line marks the expected value. Readouts normally show two decimals, using scientific notation for extreme magnitudes; displayed percentages may not sum to exactly 100% due to display rounding. Changes are session-only.

Function Transformations compares quadratic, cubic, and absolute-value bases with g(x) = a f(b(x−h)) + k. Shift controls span −5–5 (step 0.5) and scales span −3–3 (step 0.25). The fixed window is x ∈ [−8, 8], y ∈ [−10, 10]; clipped curves remain mathematically continuous. Original curves are dashed and muted; transformed curves are solid and accented. Function switching retains parameters; Reset restores a = b = 1 and h = k = 0 while preserving the selected function. Either scale at zero produces g(x) = k. Horizontal scale magnitudes above 1 compress width; negative b reverses input about x = h, visually unchanged for the two even base functions.

Loan Amortization supports $10,000–$1,000,000 principal (step $10,000), 0%–15% annual interest (step 0.25%), and 1–40 years. Defaults are $250,000, 6%, and 30 years, giving a $1,498.88 displayed monthly payment. The monthly rate is APR/1200. Zero-interest payments use P/n. Monthly calculations are never rounded; the final principal payment clears floating-point residue so the ending balance is zero. Annual points include Year 0 and conserve original principal across balance and cumulative repayment. The Year of Loan slider explores annual principal/interest totals without changing loan parameters or redrawing the graph; its maximum follows the term. Reset restores all defaults and Year 1. The model excludes taxes, insurance, fees, variable rates, and extra payments.

Dot Product uses fixed a = (1, 0) and rotating b = (cos θ, sin θ), both unit length. Its only slider spans 0°–180° with 1° steps and defaults to 60°. Three shortcut buttons set 0°, 90°, or 180°; Reset returns to 60°. The diagram uses equal x/y scaling; overlapping arrows at 0° retain distinct widths and arrowhead sizes. The live panel compares the component formula with the geometric formula. Values use three decimals, with a 1e−12 tolerance removing floating-point residue at perpendicular and endpoint angles. No dragging or additional vector controls are provided.

Determinant & Area fixes a = (1, 0) and rotates unit vector b through 0°–360° in 1° steps, defaulting to 60°. Shortcuts select 0°, 90°, 180°, and 270°; Reset restores 60°. The parallelogram vertices are 0, a, a+b, b. A fixed, equally scaled SVG window contains the entire parallelogram through a full rotation. The determinant is sin θ; geometric area is its absolute value. Cardinal-angle residue is removed using the existing 1e−12 tolerance. The live calculation and collapsed explanation connect column vectors, signed area, area scaling, singularity, and orientation; there is no matrix editor.

Concept pages return to the directory through **All concepts** near the top; related links remain in the collapsed explanation. Empty areas of the Unit Circle, network, and regression plots allow normal page scrolling. Only draggable points/vertices reserve touch gestures for manipulation.

On touch-capable devices, a transparent hit layer over each native range waits for an 8px direction threshold. Vertical swipes use native page scrolling without committing a value; horizontal drags update the existing input continuously. Taps set a value on release. Native input min/max/step sanitization is retained; no mathematical calculations change. Fine-pointer desktops continue to use native mouse handling. The shared layer is needed because native range inputs can commit a value on touch-down even with `touch-action: pan-y`. Touch checks use Chromium emulation; physical iOS/Android device behavior has not been verified.

Polar Coordinates uses nonnegative radius 0–5 (step 0.1, default 3) and angle 0°–360° (step 1°, default 45°). The fixed square SVG grid has five concentric circles and 30° radial guides. Cardinal-angle components are snapped using the shared tolerance; radius zero always maps to the origin. Two sliders and four angle shortcuts update the point, projections, readouts and live conversion immediately; Reset restores both defaults. No dragging or reverse conversion controls are included.

Inflation & Purchasing Power fixes the starting amount at $100 and compounds constant annual inflation. Two shared sliders select inflation 0%–10% (step 0.5, default 3%) and year 0–30 (default 15). The one-curve chart has fixed 0–30 year and $0–$100 axes; changing the selected year moves the marker without replacing the curve. Readouts distinguish purchasing power from future basket cost, and the live calculation shows the purchasing-power loss. There are no investment returns or variable inflation scenarios.

Shortest Path uses six fixed nodes and ten undirected edges, with A always the start. Five destination buttons and Shuffle Weights explore three stored positive-weight configurations in a deterministic cycle. Dijkstra computes distances; predecessor sets reconstruct all optimal paths, with lexicographic tie-breaking for the primary and displayed alternative. Shared edges remain solid teal, while edges unique to the displayed alternative are dashed purple. The supplied Baseline weights give A → C → E → F, cost 12 over 3 connections. Equal-Cost Paths has **three** minimum-cost routes to F at cost 8: A → B → D → F, A → B → E → F, and A → C → E → F. The panel reports the total and shows one alternative. Reset restores Baseline and F. No dragging, weight editing, random generation, or algorithm animation is included.

## Checks

```sh
node --test tests/*.test.mjs
# With the static server running and optional Python Playwright tooling:
python3 tests/browser_smoke.py
python3 tests/new_concepts_smoke.py
python3 tests/applied_concepts_smoke.py
python3 tests/navigation_touch_smoke.py
python3 tests/equation_presentation_smoke.py
python3 tests/slider_touch_smoke.py
python3 tests/portfolio_smoke.py
python3 tests/expected_value_smoke.py
python3 tests/transformations_smoke.py
python3 tests/amortization_smoke.py
python3 tests/dot_product_smoke.py
python3 tests/determinant_smoke.py
python3 tests/polar_smoke.py
python3 tests/inflation_smoke.py
python3 tests/shortest_path_smoke.py
python3 tests/pythagorean_smoke.py
python3 tests/explosion_smoke.py
python3 tests/slope_smoke.py
python3 tests/solving_smoke.py
python3 tests/factoring_smoke.py
```

The numerical checks require no package installation. To repeat the automated browser checks, install Python Playwright in your development tooling, start the local server, and run `python3 tests/browser_smoke.py`. It uses an installed Chromium browser (or Playwright’s bundled Chromium); set `CHROMIUM_PATH` to override the browser or `MATH_REFERENCE_URL` to override the server URL. Playwright is test tooling only and is not a site dependency.

For a manual browser smoke check, test search/category combinations, sliders on each function, compound-interest extremes and 0% rates, tangent slopes, coin batches and reset, network edits and dragging, collapsed information panels, and narrow-screen light/dark layouts.
