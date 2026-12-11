# Build a 3D particle simulation

Open a scene in **3D Modeling & Animation → Simulation** in Chorono Editor v0.6.0. Create a system in **Particle Graph**, add emitters and inspect the result in the viewport at any solver tick. To retain the simulation for project playback and rendering, prepare a candidate in **Bake** and apply it in **Jobs & Bake**.

The v0.6.0 3D Simulation workspace covers particles with static box, sphere and plane collisions. 3D liquid, cloth, rigid bodies and fracture are planned for v0.7.0. The [2D Physics Scene](editor-physics.md) and [2D Particle Graph](editor-particle-graph.md) have their own workflows.

## Start a particle system

1. Open or create an independent 3D viewport. Choose **Simulation**, then **Create Particle System** in **Particle Graph**.
2. Select **Continuous Emission** in the starting graph. **Node Settings** opens in the Inspector. Set **Emission Rate (particles/s)**. Inputs connected by a link get their value from the upstream node.
3. Add a second Continuous or Burst emitter with **Add Source**. Create another system to keep separate graph settings and outputs in its own tab.
4. Choose **Play Simulation**, pause at an interesting moment, or step with **Previous Tick** and **Next Tick**. Use **System Settings** to read the current step rate, duration and seed.

[Quick steps for creating and switching systems](editor-3d-helpers.md#create-and-switch-particle-systems)

## Place an emitter in the viewport

Select a **Continuous Emission** or **Burst Emission** node, then choose **Point**, **Object**, **Surface** or **Volume** in **Node Settings → Emitter Source**. The viewport marker selects the source. Move it with the XYZ gizmo or set its position in metres in the Inspector. See the [3D particle emitter helper](editor-3d-helpers.md#place-a-3d-particle-emitter) for placement and binding steps.

## Add and connect nodes

1. Choose **Add Node**, right-click an empty area of the graph or press Shift+F10 on the graph. Search by displayed name or by the identifier in the [node and property reference](editor-particle-nodes.md).
2. Drag an output port to an input, or select the two ports in order. The port kind, unit and coordinate space must match. For example, a **Scalar Value** with unit `particle/s` can drive **Continuous Emission → Rate**. The acceleration output from **Gravity** fits **Integrate Motion → Acceleration**.
3. Use **Node Settings → Inputs and Outputs** to check signatures. To change a connected port's unit, attribute or mode, focus the input and press Delete to remove its existing link first. A valid replacement takes one Undo step. Esc cancels a pending connection.
4. To make particles bounce, [enable a static collider](editor-3d-helpers.md#set-up-3d-particle-collisions). Route integrated particles to **Query Collision** and **Resolve Collision**. Pass the hit events from **Query Collision** to **Resolve Collision**. For impact sparks, route hit events through **Filter Events → Spawn on Event**. Close the main stream with **Age & Remove → Particle Output**. Use **Fit Graph** to see the whole graph.

## Inspect a particle and its contacts

1. Pause at the tick you want and open **Inspect Particles**. Pick a row or enter its **Exact ID** as shown, including any digits beyond JavaScript's safe integer range.
2. Read the position in metres, velocity in metres per second, age, lifetime and status. The displayed sphere and its collision volume share the same radius.
3. A **Hit** is a solver event with the point and time of a collision. A bounce can leave the particle clear at the end of the tick. Use **Read selected ID history** after recording to inspect earlier hits.

## Record a tick range and export data

1. Open **Record & Export → Record a Tick Range**. Set the duration, memory and event limit. Choose **Start Recording**, play or step through the range, then choose **Stop Recording**. The status reports the last complete tick.
2. Use the recorded tick control or **View First Tick** to inspect a recorded frame. Choose **Return to Live** to resume the live simulation.
3. **Export JSON** keeps the structured frames, particles, events and contacts. **Export CSV** provides tabular data for inspection outside the editor.

![Record & Export at tick 120, with particles visible over the collider in the 3D viewport](../../public/docs/screenshots/v060-particle-record-export.jpg "Stop recording to inspect the completed ticks or export the capture as JSON or CSV.")

## Bake playback for a project or render

1. Open **Bake** in the Simulation Inspector. Enter the first and last ticks, then choose **Prepare Bake**. The solver warms up through the preceding ticks.
2. In **Jobs & Bake**, choose **Preview Bake** to review the candidate. **Apply playback** binds it in one Undo step. **Discard candidate** leaves the applied playback intact.
3. Choose **Apply & return**, then save. The project stores a portable CHPTCL01 playback asset. The 3D render job reads the applied generation at the source time of each frame. For a [camera sequence](editor-3d-render.md#preview-and-render-a-camera-sequence), check that the bake covers every shot’s source frame range. A render reports an error if the particle source changed or playback is missing.
4. Bake supports up to 16 MiB of cache in this version. A 3D render supports up to 4,096 particles per frame. At fractional render times the last complete physics tick supplies the particle state.

[Jobs & Bake quick steps](editor-3d-helpers.md#bake-and-render-3d-particle-playback) · [Render a 3D scene](editor-3d-render.md)
