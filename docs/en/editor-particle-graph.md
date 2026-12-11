# Build a 2D Particle Graph

In **2D Graphics**, add or select a **Particle Emitter** layer, open **Particle** and choose **Use Particle Graph**. Choose **Window → Show Particle** if the dock is closed. This panel uses the layers, helpers and time keys of the active composition. For a standard preset without a graph, see [Create and tune a particle emitter](editor-layers-particles.md). For a 3D viewport, see [3D Simulation](editor-3d-simulation.md).

## Open the 2D graph and choose nodes

Use **Window → Open Particle in Window** if you want more room for the graph. In **Search nodes**, enter an identifier such as `source.emitBurst` or filter by a port type. Choose a match in **Node to add** and use **Add node**. **Fit** brings the graph into view. Select the card header or focus the card to open **Node properties**. The [node catalogue](editor-particle-nodes.md) lists every node and compatible port.

![The 2D Particle Graph in a detached editor panel with emission, motion and output cards](../../public/docs/screenshots/v060-particle-2d-graph.jpg "The 2D picker uses node identifiers. The selected card reveals its editable fields below the graph.")

## Choose an emission source

Choose `source.emitRate` for continuous births, `source.emitBurst` for a timed batch, or `source.emitMesh` for a supported 2D mesh source. Select an output, then an input of the same type to connect their cards.

| Source | What to set |
| --- | --- |
| **Point**, **Circle**, **Rectangle** | Set the position and the circle radius or rectangle size where applicable. Choose a rate or a count and burst time. |
| **Grid** | Select Grid on `source.emitBurst`. Set rows, columns and the X/Y spacing in metres. The grid is centred on the emitter. Remove any Count input link before using Grid. |
| **Point Helper** | Add a [Point](editor-viewport-helpers.md) in the composition. Select it in the emitter's **Point Helper** field and move it in the viewport to position births. |
| **Scene geometry** | Choose the spline or a compatible layer, then select **Boundary** or **Interior** where available. **Follow Surface** keeps a particle attached to its sampled surface while its binding remains valid. Leave it clear to let the particle move freely from its sampled birth point. |
| **Recorded Particle** | Choose a recorded source emitter and enter the decimal particle ID or the event ID as needed. If the upstream physics has changed, update its bake before using that recording as a source. |


## Tune particle physics and limits

Open **Physics settings and seed** for system-wide settings. Modify node values under **Node properties**. The 2D velocity, extent and position fields use X/Y components. Choose **Validate graph** to check a new connection or source before baking.

| Setting | How it affects the simulation |
| --- | --- |
| `stepHz` | 1–240 solver steps per second. The interval is `1 ÷ stepHz` seconds. |
| `durationSeconds` | Active simulation duration from 0.001 to 600 seconds, subject to tick and resource budgets. |
| `metersPerPixel` | Positive scale at most 1 m/px. For example, 0.01 m/px makes a 50 px distance equal to 0.5 m. |
| `maxParticles` / `maxEventsPerTick` | Bound live physics capacity and events generated per tick. The supported field limits are 4096 particles and 32768 events. Use draw limits below to reduce display cost independently. |
| **Seed** | Unsigned 32-bit seed for repeatable births and variations when all other inputs match. |
| **Initial Velocity**, **Velocity Variation** | Set X and Y in m/s. Variation adds a seeded offset per axis at primary birth. |
| **Lifetime Min** / **Lifetime Max** | Give each new particle a lifetime in seconds. Equal limits give a fixed lifetime. An omitted bound uses the stored fixed value. |
| **Collision Radius** and **Particle Group** | Radius governs contact in metres. The group is a name that can be read by `select.group`. |
| **Scene colliders** | Use **Add collider** for eligible scene geometry, or **Add helper collider** for a Ground or Collider helper. Route their contacts through `solve.queryCollision` and `solve.resolveCollision`. |


## Build a grid that responds to a target

1. Use a `source.emitBurst` node with **Grid**. Set 10 columns, 10 rows and 0.50 m spacing on each axis. At 0.01 m/px, this creates 100 particles spaced 50 px apart.
2. Route the final stream through `state.ageAndKill` → **Distance to Point** → `output.particles`. Pick a **Point Helper** or a **2D Target** under **Distance target**. Set a **Distance range** of 2 m, with minimum and maximum scale of 0.18 and 1.
3. Under **Particle appearance**, choose a square or an eligible 1:1 scene vector as the visual prototype. Drag the target in the viewport. At 0 m the scale multiplier is 0.18, at 0.5 m it is 0.385, and at 2 m it reaches 1. Beyond that range, the multiplier stays at 1.

![The Grid burst settings with source.emitBurst selected and Grid set as the emission shape](../../public/docs/screenshots/v060-particle-2d-burst.jpg "Edit columns, rows and spacing in the burst node. Its displayed count follows rows × columns.")

![A 10 by 10 grid of particles shrinking near a 2D Target in the composition viewport](../../public/docs/screenshots/v060-particle-grid.jpg "Move the target to shift the area of smaller squares. The solver retains the same particle identities and contact radius.")

## Set appearance and draw limits

Expand **Particle appearance**. Choose a built-in shape or an eligible scene vector or image asset. A scene vector can use a solid fill or centred solid stroke. Project images retain source colour and alpha. The particle's drawn size fits the source bounds proportionally.

**Viewport draw limit** and **Final draw limit** independently cap drawn particles per emitter, from 0 to 4096. Both default to 4096. Set a lower viewport limit for editing and a higher final limit for raster delivery. A zero limit hides drawing in that output. The solver retains the full particle set, IDs, hit records and bake.

![Particle appearance with separate viewport and final draw limits in the 2D workspace](../../public/docs/screenshots/v060-particle-2d-appearance.jpg "The lower viewport draw limit shows fewer squares while the same grid continues to hold 100 physical particles.")

## Inspect and measure a particle

1. Scroll to **Particle inspection** and pause. Use **Previous tick** or **Step** to align the displayed solver tick and composition time. Pick a listed particle or enter its **Exact ID**.
2. Read position, velocity, age, lifetime, birth and death values for that particle. Choose an eligible **Measurement target**. **Center to boundary** reads the distance from the particle's centre to the nearest boundary. **Surface clearance**, **Intersection** and **Nearest point** describe the current state against the chosen geometry.
3. Open **Events / hits** for the same ID. A swept Hit can occur earlier in the step and the particle can finish clear of the collider. Choose **Start capture**, step or play forward, then choose **Stop capture** to review recorded ticks or export JSON and CSV. Use [Viewport Helpers](editor-viewport-helpers.md) and [2D Physics calculations](editor-physics-calculations.md#read-particle-contact-at-a-fixed-tick) to check the environment or a known contact.

![The 2D Particle Inspector displaying an exact particle ID and its numeric state](../../public/docs/screenshots/v060-particle-2d-inspector.jpg "Use the ID and tick to compare physical measurements across playback and capture.")

## Key and bake the simulation

1. Pick a Timeline and move to the first time. Use the diamond next to an eligible numeric setting, such as emission rate, initial lifetime, an unlinked force component, appearance size or opacity. Move the playhead and set a second value and key. The diamond removes an existing key at the current time. Right-click it to jump between keys.
2. **Manual** lets you stage an edit for **Set Key**. **Auto** and running **REC** write eligible edits to the active Timeline. The physics solver samples keyed physics values at each step. Appearance is sampled at draw time.
3. Open **Particle playback bake** in the Particle panel. A retained job also appears in **Jobs & Bake**. Set the first and last tick and the memory budget, then choose **Prepare / Re-bake**. Inspect the computed time range and choose **Apply playback**, then save and reopen the Scene JSON and scrub the Timeline.
4. Re-bake after changing a source field that drives physics. Draw limits, appearance and target distance can be adjusted against an existing bake. Use the raster export for a PNG or image sequence. Check format capability before delivering the graph to an external runtime.

To drive an unconnected numeric node input from a saved parameter or an independent Timeline channel, follow [Wire a 2D Particle Graph](editor-state-machines-wires.md#wire-a-2d-particle-graph). The fixed-step solve samples these inputs in preview, seek and Bake.

![The keyed emission rate in the Particle inspector aligned with the selected 2D Timeline](../../public/docs/screenshots/v060-particle-2d-timeline.jpg "The diamond works on the active Timeline and playhead. Here the saved emission rate already has a key at this time.")

![Particle playback bake showing a prepared fixed-tick range and the Apply playback button](../../public/docs/screenshots/v060-particle-2d-bake.jpg "Inspect a candidate recording before applying it to the Scene JSON.")
