# Simulate 2D liquid and build a Metaball surface

Use **2D Graphics → Physics → Liquid**. The Physics Scene supplies the Timeline, world scale, acceleration and colliders. The Liquid layer stores the baked particle motion. Its **Appearance** settings build the visible surface from those recorded positions.

## Create the container, emitter and drain

1. Choose **Window → Show Physics** if the dock is closed. In **Liquid**, choose **Create Physics Scene** when prompted, then **Add Liquid**. A Liquid output layer appears on the Timeline.
2. Under **Container**, enter X, Y, width and height in composition pixels. Set the **Emitter** rectangle inside it. To start with two stationary births for a surface test, set **Particle spacing** to 24 px, **Initial particles** to 2 and **Particles per second** to 0.
3. For a flowing setup, raise **Particles per second** and place the emitter above the area where you want the liquid to collect. Enable **Drain** to remove particles crossing the chosen rectangle. Keep the emitter and drain inside the container. Choose a large enough emitter for the requested number and spacing.
4. Open **Shared world settings** to verify the world scale, solver steps and bake samples. In **Physics → Rigid → Fields & Colliders**, link supported Ground, Collider, Gravity and Wind [helpers](editor-viewport-helpers.md#add-a-field-or-collider). Liquid contacts use one-way static boxes, circles and Ground. The liquid responds to a collider while the collider keeps its authored motion profile.

![The 2D Liquid dock showing the emitter rectangle and its rate and initial particle controls](../../public/docs/screenshots/v060-liquid-emitter.jpg "The Emitter sets where and how many particles are born. The Container defines the closed simulation bounds.")

## Set the liquid solver

| Control | What it changes |
| --- | --- |
| **Particle spacing** | Sets rest spacing in pixels. A smaller spacing permits finer sampling. Collision radius is half the physical spacing and density support extends to twice that spacing. |
| **Liquid density** | Sets the planar rest density in kg/m². At the same spacing, a higher density assigns more mass to each sample. The density constraint works on the ratio to this rest value. |
| **Liquid iterations** | Sets how many density corrections run per fixed tick, from 1 to 12. Raise it to compare compression in a crowded region. Each extra iteration adds solver work. |
| **Liquid seed** | Repeats the emitter's placement sequence when the recipe and timing match. |
| **Solver step (Hz)** / **Bake samples (FPS)** | Solver Hz controls the physical step. Bake FPS selects which completed steps store position samples. The playback clip also retains birth and drain events at their fixed ticks. |

![Liquid settings with spacing, density and iterations above the appearance section](../../public/docs/screenshots/v060-liquid-solver.jpg "The three Liquid settings affect the physical calculation. The controls below them affect the drawn output.")

## Preview and apply the bake

1. Choose **Preview Liquid**. Move **Liquid preview time** inside the dock to review the prepared data before writing playback.
2. Check the **active**, **emitted** and **drained** counts beside the region diagram. For example, if five particles were emitted and three drained, two remain active. With equal particle mass, the same accounting applies to mass.
3. Choose **Apply Liquid Bake** and scrub the selected Timeline. Change a physical setting and prepare a replacement before applying it. Save and reopen the Scene JSON to verify the accepted playback. Use [raster export](export-overview.md) to deliver PNG frames or a sequence.

![Liquid preview showing the prepared bake and the sampled particle diagram](../../public/docs/screenshots/v060-liquid-preview.jpg "Read the preview counts and time before choosing Apply Liquid Bake.")

## Turn particles into a Metaball surface

1. Apply a Liquid bake and open **Appearance → Metaball surface**. Set the colour in **Output color**. Scrub to a time with visible particles, then adjust the surface settings below.
2. For the two-particle example, set **Surface radius** to 20 px and both cell sizes to 1 px. Set **Iso threshold** to 0.65. The fields overlap strongly enough to draw one joined shape. Raise the threshold to 1.2 to see the droplets separate at the same physical sample.
3. Choose **Viewport cell** for editing detail and **Final cell** for raster export quality. A smaller cell samples the outline more finely. If the surface grid exceeds its work limit, increase cell size or reduce the surface radius.

| Appearance control | Effect |
| --- | --- |
| **Surface radius** | Sets the support of each particle's field, from 1 to 256 px. A larger support extends where fields can overlap. It also changes the kernel's peak, so tune this together with the threshold. |
| **Iso threshold** | Sets the dimensionless level from 0.002 to 4. A lower level admits weaker parts of the field. A higher level trims them and can split a narrow bridge. |
| **Viewport cell** / **Final cell** | Set the field sample spacing from 0.5 to 64 px. They affect the surface contour and processing cost. |
| **Output color** | Changes the output layer's colour. The layer's opacity and transform also apply to the reconstructed surface. |

![Two liquid drops joined into a Metaball at Iso threshold 0.65 in the 2D editor](../../public/docs/screenshots/v060-liquid-fused.jpg "The cyan bridge fills the gap between the same two baked particles at the lower threshold.")

![The same two liquid drops separated at Iso threshold 1.2 in the 2D editor](../../public/docs/screenshots/v060-liquid-split.jpg "The higher threshold separates the surface without changing the baked particle positions.")

## Understand the PBF and surface calculations

The 2D solver uses Position Based Fluids. It converts spacing to metres as `ℓ = spacingPx ÷ pixelsPerMeter` and uses a two-dimensional density kernel with support `H = 2ℓ`. The normalised Poly6 weight is `4(1 − r²/H²)³/(πH²)` inside that support. All particles have the same calibrated mass `(16π/51) × density × ℓ²`. That makes a fully populated square reference lattice start at the target density.

Each tick advances motion with the authored fields, projects contacts and iteratively corrects compressed neighbourhoods. It then removes particles crossing the drain, adds scheduled births and records the completed state. The density constraint corrects compression while allowing lower density at a free surface. The current planar profile models a single phase.

Metaball samples the dimensionless sum of particle weights using **Surface radius** as the visual support. The renderer traces the chosen threshold through the grid and triangulates its contours. This calculation reads the accepted bake each time you change the surface settings. For shared scale, forces and time conversion, see [2D Physics calculations](editor-physics-calculations.md).
