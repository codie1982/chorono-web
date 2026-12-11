# Set scale, timing and contacts in 2D Physics

Use **2D Graphics → Physics → Rigid → Edit Source**. **World & Sampling** controls scale and time. The **Bodies** list owns rigid membership and material settings, while **Fields & Colliders** connects [Viewport Helpers](editor-viewport-helpers.md#add-a-field-or-collider). These settings also supply the shared environment for [2D Liquid](editor-physics-liquid.md).

## Convert pixels, metres and time

| Setting | Calculation and example |
| --- | --- |
| **Pixels per metre** | A length in metres is `pixels ÷ pixelsPerMeter`. At 100 px/m, 50 px is 0.5 m. The 2D Particle Graph exposes the reciprocal as `metersPerPixel`, which is 0.01 m/px in this example. |
| **Solver step (Hz)** | One step takes `1 ÷ Hz` seconds. At 60 Hz the step is about 16.67 ms. At 120 Hz it is about 8.33 ms, so the solver advances in shorter intervals over the same duration. |
| **Bake samples (FPS)** | Controls stored playback samples. For example, a 30 FPS bake with a 120 Hz solver typically stores one pose every four steps. Internal collision and liquid event times can fall between the stored positions. |
| **Start (ms)** / **Duration (ms)** | Author the simulation interval on the selected Timeline. A hit after 450 ms with a world start at 100 ms occurs at Timeline time 550 ms. |
| **Gravity X / Gravity Y** | The 2D world uses X positive right and Y positive down. With 100 px/m, +9.81 m/s² is +981 px/s² in composition units. |

Viewport zoom and the [measurement ruler](editor-viewport-helpers.md) can be adjusted while working. Physics scale comes from the simulation's authored world settings.

![The 2D Physics World and Sampling settings with Ground and Gravity helpers enabled](../../public/docs/screenshots/v060-physics-world-settings.jpg "This scene solves at 120 Hz, stores 30 bake samples per second and uses 100 pixels per metre.")

## Set rigid body material and activation

1. Under **Bodies → Edit**, pick **Density** or **Mass** as the **Mass source** for a dynamic body. At 100 px/m, a 100 × 50 px rectangular body has an area of 0.5 m². At 4 kg/m² its resolved mass is 2 kg. With **Mass**, enter 2 kg directly and the world resolves the associated density from the current collider area.
2. Set **Friction** for sliding contact, **Restitution** for rebound, and **Air friction** for damping. Contact friction and restitution run from 0 to 1. **Velocity X/Y** is in px/s and **Angular velocity** is in degrees per second.
3. Set **Collision group** (1–16) and the **Collides with groups** checkboxes. Each body's mask must admit the other's group. Use **On Impact** when a body should stay still until an eligible hit and **Kinematic** when the Timeline should drive its position and rotation.
4. Choose **Preview** and inspect the result before baking. To tell a low restitution from a blocked collision, check both bodies' group filters first.

![The 2D rigid-body settings for mass, restitution, velocity, activation and collision groups](../../public/docs/screenshots/v060-physics-body-settings.jpg "The example body uses an explicit 8 kg mass. Use the dropdown to work from density instead.")

## Calculate and bind force helpers

A Gravity or Wind helper takes a magnitude in m/s² and a direction in degrees. The solver uses the normalised direction of the helper arrow times that magnitude. At 0°, a 2 m/s² field gives `(+2, 0)`. At 90° it gives `(0, +2)`. If **Influence radius** is 100 px at 100 px/m, the uniform field applies up to 1 m from its origin. A radius of 0 applies throughout the world.

Enable the helper in **Fields & Colliders** for the Physics Scene. A bound Gravity field supplies the world gravity where that field applies. Wind adds acceleration. To drive a 2D emitter, select the corresponding helper in its Gravity or Wind node. A Wind helper supplies acceleration, so use acceleration mode.

## Read particle contact at a fixed tick

Particle Graph **Query Collision** produces a swept Hit during a step. **Resolve Collision** then updates the motion according to restitution, friction and margin. After reflection, the particle can be clear of the collider by the end of that same step. The Particle Inspector therefore shows contact events separately from the current intersection and measured distances.

For a simple stationary wall at X = 1 m, a particle starting at X = 0 with speed 2 m/s and radius 0.1 m reaches the wall when its centre is at X = 0.9 m, after 0.45 s. A restitution of 0.5 reflects the normal velocity from +2 to −1 m/s. The current surface clearance is the centre-to-wall distance minus the particle radius, so it can be positive when the record still contains that hit. See [2D Particle Graph](editor-particle-graph.md#inspect-and-measure-a-particle).
