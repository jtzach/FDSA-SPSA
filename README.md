# Optimization Lab · FDSA, SPSA and confidence intervals

[Open the live lab](https://jtzach.github.io/FDSA-SPSA/)

An interactive companion to Ioannis Tzachristas’s TUM lecture on stochastic approximation for transportation model calibration, based on the presentation slides of Qinglong Lu. The homepage features the instructor’s sketch by Vletsas.

## Use it in class

The [confidence interval lab](https://jtzach.github.io/FDSA-SPSA/#confidence) follows Ioannis Tzachristas’s lecture based on Vishal Mahajan’s teaching material. Sample simulated Munich incomes, shade a [normal curve](https://jtzach.github.io/FDSA-SPSA/#normal), compare [transport surveys](https://jtzach.github.io/FDSA-SPSA/#cases) and [plan a sample](https://jtzach.github.io/FDSA-SPSA/#planner). The [12 exercises](https://jtzach.github.io/FDSA-SPSA/#exercises) include hints and worked solutions. [Downloads](https://jtzach.github.io/FDSA-SPSA/#downloads) include the confidence intervals lecture, both Important Distributions decks, and the optimization slides in PDF and PowerPoint.

### Optimization experiments

Start by moving the orange ball toward the lower of two readings. Each experiment has a 45-second guided demo, pause and replay, manual controls, a short introduction and a formula.

| Experiment | What students can try |
| --- | --- |
| [FDSA](https://jtzach.github.io/FDSA-SPSA/#fdsa) | Probe each knob in both directions and combine the slopes. |
| [SPSA](https://jtzach.github.io/FDSA-SPSA/#spsa) | Test one random pattern of signs and its opposite. |
| [Comparison](https://jtzach.github.io/FDSA-SPSA/#compare) | Compare progress with equal numbers of model calls, up to 20 knobs, and repeat with different seeds. |
| [Traffic calibration](https://jtzach.github.io/FDSA-SPSA/#traffic) | Fit two road flows to one bridge count. Add earlier counts and see how the preferred split changes. |
| [Gains and noise](https://jtzach.github.io/FDSA-SPSA/#gains) | Vary probe distance, move size, measurement noise and repetitions. |

The [questions](https://jtzach.github.io/FDSA-SPSA/#practice) check understanding. [Lecture notes](https://jtzach.github.io/FDSA-SPSA/#notes) cover estimators, gains, constraints, replication and choosing a method. The included teaching materials are available as [PDF](materials/lecture.pdf) and [PowerPoint](materials/lecture.pptx).

## Model conventions

Two-sided FDSA uses 2p model calls per gradient estimate for p knobs. SPSA uses two. A center or validation measurement costs an additional call when taken. The comparison shows the known height of the teaching surface so the class can judge progress; the algorithms only receive the simulated probe readings. A single random run is an illustration, and the relative performance depends on the problem, gains, noise and seed. The bridge counts are a teaching example.

## Run or edit

Open `index.html` in a browser. The simulations run offline, and the lecture links work when the `materials` directory is alongside the file. The homepage portrait, styles, and scripts are embedded. In a separate single-file export, lecture links go to the hosted teaching files.

Edit the files in `src`. Build from the repository root with Node.js 22 or later:

```sh
node build.cjs
node --test tests/search.test.cjs
```

To produce a standalone export too, supply its filename as the first argument to `build.cjs`. GitHub Pages serves the root of `main`. Commit the rebuilt `index.html` when changing the source.
