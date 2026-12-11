# Set up and bake a 2D Physics Scene

In **2D Graphics**, open **Physics**, or choose **Window → Show Physics** if its dock is closed. A Physics Scene owns its members, shared fields and solver settings. Choose the active Timeline before creating the scene.

## Create a Physics Scene

1. Open **Physics → Rigid → Create Physics Scene**. Select a closed shape or another compatible layer in the viewport, choose **Add Body**, then assign its role.
2. For a first test, create a falling **Dynamic** box and a **Ground / Static** floor. A **Kinematic** body follows eligible position and rotation keys from the selected Timeline. **On Impact** holds a dynamic body at its starting pose until an eligible contact triggers it.
3. Use **Edit** on a body to set mass or density, bounce, friction and collision groups. In **World & Sampling**, review the target Timeline, start and duration, solver Hz, baked sample FPS and pixels per metre. Higher solver Hz gives more steps in the same range. Sample FPS controls the density of saved playback.
4. In **Fields & Colliders**, bind [Ground, Collider, Gravity or Wind helpers](editor-viewport-helpers.md#add-a-field-or-collider). A bound Gravity helper supplies gravity for the Physics Scene. Wind adds acceleration in its configured area.

![The Rigid Physics panel alongside a box on its ground collider](../../public/docs/screenshots/v060-physics-rigid.jpg "The orange body and blue floor are scene layers. The labelled Gravity and Ground overlays show the shared environment.")

For worked examples of world units, time, body mass and collision, see [2D Physics calculations](editor-physics-calculations.md).

## Preview, bake and replay

1. Choose **Preview** and scrub the simulated time to inspect contacts. Use **Cancel** or **Discard** to exit a temporary result.
2. Choose **Apply bake** when the result is ready. Play the selected Timeline to review the saved motion. Use **Inspect Bake** to see the applied record and whether its source changed.
3. Save the Scene JSON, reopen it and replay the Timeline. To deliver pixels, use a supported [raster export](export-overview.md).

## Simulate rope and cloth

### Create and bake a rope

1. In **Physics → Rope**, choose **Add Rope** and place the two endpoints in the viewport. Set the segments and rest length. Choose fixed, free or target-driven attachments for each end.
2. Set stretch and bend compliance, damping and shared fields. **Rope Preview** lets you check sag, ground contact and the endpoints. Use **Apply Rope Bake** to keep the result for Timeline playback.

![The Rope tab showing endpoint controls beside an orange rope and a Ground helper](../../public/docs/screenshots/v060-physics-rope.jpg "Set the start and end attachments before previewing the rope against the shared environment.")

### Pin and bake a cloth mesh

1. In **Physics → Cloth**, select a fixed-topology Mesh2D and choose **Add Selected Mesh**. Use a pin preset or a pin target to determine the attached vertices.
2. Set surface density, stretch, shear, bend, collision radius and damping. Run **Cloth Preview**, then **Apply Cloth Bake**. Scrub the result to check the pins, ground contact and the mesh's texture.

![A cloth simulation with a four-colour mesh, Wind and Ground overlaid in the viewport](../../public/docs/screenshots/v060-physics-cloth.jpg "Preview the motion with a textured mesh so changes in shape and UV placement are visible.")

## Simulate liquid and metaballs

1. Choose **Physics → Liquid → Add Liquid**. Define the container and emission region. Set particle spacing, initial count and particles per second. Bind shared fields and add a drain if the setup needs an outlet.
2. Preview the liquid and check the result around boundaries and drains. In the appearance controls, choose the **Metaball** surface. Raise or lower its radius and threshold to see whether close droplets join.
3. Compare viewport and final surface quality. Appearance settings can reuse the same physical bake. Apply the liquid bake and scrub the Timeline before exporting. For all solver and appearance fields and the two-drop threshold walkthrough, see [2D Liquid and Metaball](editor-physics-liquid.md).

![Metaball liquid visible as a joined cyan surface in the Physics workspace](../../public/docs/screenshots/v060-physics-liquid.jpg "The rendered surface comes from the simulated liquid particles. Tune the appearance after checking the motion.")

## Simulate smoke and flame

### Simulate and bake smoke

1. Choose **Physics → Smoke → Add Smoke**. Set the simulation bounds and emitter inside them. Choose the cell size for the grid, then set **Smoke emission**, **Heat emission** and emitter velocity.
2. In **Flow**, set **Thermal lift**, **Smoke weight**, **Smoke decay** and **Cooling**. Bind the supported ground, colliders or fields through the Physics Scene.
3. Preview the density and temperature channels and scrub the smoke preview time. Check the pressure residual, divergence before and after projection, and maximum Courant number in the preview diagnostics. Apply the bake to play the stored field on the Timeline.

### Add fuel and flame

1. In **Combustion**, choose **Enable flame**. Set **Fuel emission**, **Ignition temperature**, **Burn rate**, **Heat release** and **Smoke yield**. These settings determine when fuel reacts and what it adds to the temperature and smoke fields.
2. Preview fuel, temperature and emission. Check that fuel heats enough to ignite. Apply the finished bake and use the flame appearance settings to tune the rendered result against the intended background.

![A baked flame in the composition with the Smoke controls open in the Physics dock](../../public/docs/screenshots/v060-physics-flame.jpg "Review the flame on the intended background before exporting.")
