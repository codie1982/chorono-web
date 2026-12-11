# 3D Simulation Helpers

Open **Help → Helper Docs** and search for **3D Simulation Helpers** to find these quick starts inside Chorono Editor. They follow the v0.6.0 desktop workflow in **3D Modeling & Animation → Simulation**.

## Create and switch particle systems

With a 3D scene open, select **Simulation → Particle Graph → Create Particle System**. Each system gets a graph tab and its own Inspector settings. Switch tabs to edit a different system. The scene can hold up to eight systems, and each tab remembers its graph pan and zoom.

![Two particle system tabs below the 3D viewport, with Burst Emission selected in the first graph](../../public/docs/screenshots/v060-particle-simulation.jpg "Use Create Particle System for a separate graph. Use Add Source for another emitter in the current graph.")

## Place a 3D particle emitter

In **Particle Graph**, choose **Add Source → Continuous Emission** for a rate over time or **Burst Emission** for a group of particles born at once. Select the new node and choose a source under **Node Settings → Emitter Source**.

| Source | Where particles start |
| --- | --- |
| Point | At the XYZ position in metres. **Place Point in Viewport** picks native geometry or the Y = 0 plane. |
| Object | At a native object's pivot. |
| Surface | Across the face you pick on a native object, sampled by area. |
| Volume | Inside a box or sphere defined in Node Settings or linked with **Pick Volume Object**. |

Click a source marker in the 3D viewport to select its graph node. Drag an X, Y or Z handle, or enter the position in the Inspector. A drag creates one Undo step. On bound sources, the position acts as an offset in scene axes. **Cancel Pick** keeps the existing binding.

![The emitter Move gizmo in the 3D viewport and the active Volume source in Node Settings](../../public/docs/screenshots/v060-particle-emitter-viewport.jpg "Select the emitter marker to move it in 3D. Node Settings shows its source and position.")

## Set up 3D particle collisions

Add a native box, sphere or plane to the scene. In **Simulation → System Settings → Colliders**, enable the object for the selected particle system. A plane is infinite. Add **Query Collision** and **Resolve Collision** to the active graph and connect the particle stream and hit events. See [Add and connect nodes](editor-3d-simulation.md#add-and-connect-nodes) for the wiring.

## Inspect a particle and its contacts

Pause at a useful tick and choose **Inspect Particles**. Select a row or enter the decimal **Exact ID**. Read position, velocity, age and status for the current tick. A particle can bounce during a solver step and finish it clear of the collider. Use **Record & Export** and **Read selected ID history** to review earlier hits. See [record and export particle data](editor-3d-simulation.md#record-a-tick-range-and-export-data).

## Bake and render 3D particle playback

Open **Bake** in the Simulation Inspector and choose the first and last ticks. Choose **Prepare Bake**. In **Jobs & Bake**, use **Preview Bake** to inspect the candidate and **Apply playback** to attach it to the current system in one Undo step.

![Jobs & Bake showing a particle playback candidate and its Apply playback action](../../public/docs/screenshots/v060-particle-bake-candidate.jpg "Review the candidate tick range, then apply playback to keep it with the scene.")

Choose **Apply & return** and save the project so the playback travels with it. The [3D Render workspace](editor-3d-render.md) reads the applied playback for a still or a [camera sequence](editor-3d-render.md#preview-and-render-a-camera-sequence). Bake the physics ticks used by each shot’s source frame range. If the render reports stale playback after a source edit, prepare and apply a fresh bake.
