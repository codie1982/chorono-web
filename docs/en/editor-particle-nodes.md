# Particle Graph nodes and properties

Use this reference with [3D Simulation](editor-3d-simulation.md) or the [2D Particle Graph](editor-particle-graph.md). In 3D, the node picker groups the catalogue by task. The 2D picker uses the identifiers below, such as `source.emitBurst`. **Distance to Point** appears by name in 2D. Use either name or identifier when following the guide for the corresponding workspace.

The catalogue has 24 base node kinds and the 2D **Distance to Point** appearance node. **Emit from Mesh** is a 2D source. In an independent 3D scene, use **Emitter Source → Surface** on a Continuous or Burst node for supported native polygon faces.

## Emission

| Node | Settings | Inputs and outputs |
| --- | --- | --- |
| **Continuous Emission** (`source.emitRate`) | Rate in particles/s, source shape and position in metres. Shape adds size, radius or a geometry binding. See the [2D source list](editor-particle-graph.md#choose-an-emission-source). | Optional incoming particle set and scalar Rate. Outputs Particles. |
| **Burst Emission** (`source.emitBurst`) | Count and time in seconds, plus emitter shape and placement. An incoming event drives births with the configured delay. In 2D, Grid adds columns, rows and X/Y spacing. | Particle set, Events and integer Count. Outputs Particles. Remove the Count link for a 2D Grid so rows × columns controls the count. |
| **Emit from Mesh** (`source.emitMesh`, 2D) | Rate, offset, Source geometry, outline or fill, and Follow Surface. Use supported 2D source geometry. | Particle set, world-space Mesh and Rate. Outputs Particles. |

## Particle State

| Node | Settings | Inputs and outputs |
| --- | --- | --- |
| **Initialize Particles** (`state.initialize`) | Initial velocity and velocity variation (m/s), lifetime (s), collision radius (m) and group. The 2D profile also offers lifetime min and max. | Particles → Particles. Sets initial values on primary births. |
| **Read Attribute** (`state.readAttribute`) | Attribute and coordinate space for vectors. Common attributes are position, velocity, age, lifetime and size. | Particles → Value sampled per particle. |
| **Write Attribute** (`state.writeAttribute`) | Attribute, vector space, value, Apply to Each Particle and Write Operation (replace or add). | Particles, a compatible per-particle Value and optional Mask → Particles. |
| **Set Lifetime** (`state.setLifetime`) | Lifetime in seconds. | Particles and optional Lifetime → Particles. Sets lifetime on primary births. |
| **Age & Remove** (`state.ageAndKill`) | Advances age by the fixed step and removes particles when they expire. | Particles → surviving Particles and Events. |

## Forces and selection

| Node | Settings | Inputs and outputs |
| --- | --- | --- |
| **Gravity** (`field.gravity`) | World acceleration (m/s²). In 2D, an eligible Gravity helper can drive it. | Vector Acceleration → per-particle Acceleration field. |
| **Wind** (`field.wind`) | **Acceleration** mode uses m/s². **Target Velocity** uses world velocity (m/s) and drag (1/s). In 2D, use an eligible Wind helper to drive the field. | Acceleration or Velocity + Drag → per-particle Acceleration field. Remove links to affected ports before changing the mode. |
| **Drag** (`field.drag`) | Drag coefficient (1/s). Higher values damp velocity faster. | Drag → per-particle Acceleration field. |
| **Select by Group** (`select.group`) | Particle Group. | Particles → Mask for the chosen group. |
| **Select by Attribute** (`select.attribute`) | Attribute, space for vectors, comparison (less than, greater than, equal and inclusive variants), threshold and vector component or magnitude. | Particles and compatible Threshold → Mask. |

## Motion, collisions and events

| Node | Settings | Inputs and outputs |
| --- | --- | --- |
| **Integrate Motion** (`solve.integrate`) | Force Combination. Choose **Sum** or apply force before drag. | Particles and world Acceleration field → updated Particles. The 3D graph supports Shift to combine forces at the acceleration input. |
| **Query Collision** (`solve.queryCollision`) | Collider Filter limits eligible colliders. An empty filter considers the enabled set. | Particles and optional Collider set → collision Events. |
| **Resolve Collision** (`solve.resolveCollision`) | Bounce, slide or kill. Bounce restitution and friction are 0–1. Restitution 0 removes rebound, 1 preserves the normal speed for an ideal bounce. Contact margin is in metres. Maximum Contacts per Tick is 1–8. | Particles and collision Events → Particles with the selected response. |
| **Filter Events** (`event.filter`) | Select birth, hit, contact-begin, contact-end or death. Add a collider filter when relevant. | Events → filtered Events. |
| **Spawn on Event** (`event.spawn`) | Count, maximum spawn depth, cooldown in ticks, velocity, lifetime, radius and group for children. | Events → Next Tick Births. Children enter on the following solver tick. |

## Data and output

| Node | Settings | Inputs and outputs |
| --- | --- | --- |
| **Scalar Value** (`data.scalar`) | Value, unit and number type (scalar or integer). | Value output. Set it to `particle/s` to drive Rate, or choose an integer for Count. |
| **Vector Value** (`data.vector`) | Vector components, value unit, coordinate space and sampling mode. | Optional component inputs → vector Value. Per-particle sampling uses field ports. |
| **Sample Curve** (`data.sampleCurve`) | Time (s), curve duration (s), unit, sampling and curve points. Point positions run from 0 to 1 over the duration. | Time → interpolated Value. Per-particle sampling uses field ports. |
| **Transform Space** (`data.transform`) | Unit, sampling and destination space. | Vector Value in the opposite space → converted Value. Choose World or Emitter explicitly. |
| **Particle Output** (`output.particles`) | Publishes the final particle stream. | Particle set input. |
| **Debug Output** (`output.debug`) | Maximum Inspection Rows (1–4096). | Particles and Events inputs for inspection. |
| **Distance to Point** (`output.distanceToPoint`, 2D) | Point Helper or 2D Target, distance range (m), minimum and maximum visual scale. | Particles → Particles. Connect it before Particle Output to scale the drawn particles by distance. The solver continues to use its physical radius. |

## Read a port signature

The editor checks the port direction, data kind, unit and vector space. A list of particles, a field with one value per particle, a single value and an event stream are different port kinds. Use **Read Attribute** to produce a field and **Transform Space** to convert supported vectors between emitter and world space. In **Node Settings → Inputs and Outputs**, check the signature before connecting a link or changing a type setting.

| Setting | How to choose a value |
| --- | --- |
| **Value Unit** | Available units are unitless, m, s, m/s, m/s², 1/s and particle/s. Match the unit shown on the destination port. |
| **Coordinate Space** | World follows the scene axes. Emitter follows the emitter's transform. A transform of a position measured in metres includes translation. Directions and velocity vectors use the linear part of the transform. |
| **Sampling Mode** | Uniform is one shared value. Per-particle sampling evaluates a field for each particle. Vector Value uses two components in 2D and three in 3D. |
| **Particle Attribute** | Position and velocity are vectors. Age and lifetime are scalars in seconds. Size is a scalar in metres for physical particle radius. |
| **Event versus tick** | The solver steps in fixed ticks. Inspect a Hit event for contact time within a tick and use the tick's particle snapshot for the end-of-step state. |
