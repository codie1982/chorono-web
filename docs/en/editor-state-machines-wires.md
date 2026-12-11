# Connect properties with parameter wires

A Wire uses a scene parameter or a layer channel to drive a layer property through an expression. Use it to make one value follow another, for example to control blur from a single scene parameter. The v0.6.0 editor shares the typed channel catalogue across the Wire picker, MCP and SceneAPI Script.

## Create a relationship

1. In **Wires**, choose **+ New Wire**. You can also use the link control next to a supported property or right-click its Timeline channel and choose **Wire This Parameter…** to preselect the target and its type.
2. In **Source**, choose a scene parameter or a layer channel. In **Target**, choose an eligible layer channel. Check the type shown by each picker.
3. Enter an **Expression**. `source` (or `s`) is the input value. For a numeric source, try `source * 3`. For a compatible color source and target, use `source` to pass the color through. **Clamp output** accepts min and max limits for scalar targets, including supported legacy Boolean mappings.
4. Check the value in **preview**, leave **Enabled** checked and choose **Create Wire**. Scrub the Timeline or run the interaction in [Preview](editor-preview.md) to see the evaluated result over time. To revise the connection, open its card in **Wires** and choose **Apply Changes** after editing.

For a first test, add a Blur effect to a layer, create a numeric scene parameter with a default of `7`, and wire it to that slot’s radius with `source * 3`. The evaluated radius is `21 px`.

![Wire Parameter dialog with Amount as source, an effect slot radius as target, and 21.00 in preview.](../../public/docs/screenshots/v060-wire-blur.jpg "Searching by the blur slot address exposes its numeric radius. The expression turns a source of 7 into a radius of 21 px.")

## Find supported channels

The picker lists channels present in the current scene. Add the relevant effect, modifier or node before looking for its fields. Addresses returned by discovery include the actual IDs in your scene.

| Area | Eligible channels | Example property path |
| --- | --- | --- |
| [2.5D](editor-desktop-2d-authoring.md) | Layer Z, supported saved camera channels and Mesh2D vertex Z with a valid topology binding | `depth25d.z` |
| [Spline points and Bézier handles](editor-desktop-2d-authoring.md#edit-a-spline-and-its-modifier-stack) | X and Y of existing points and handles by stable ID | `spline.points.<id>.x`, `spline.handles.<id>.y` |
| [Modifiers and UV Map](editor-mesh2d.md) | Eligible settings by modifier slot ID. Reordering the stack preserves those addresses. | `modifierStack.<id>.settings.amplitudePx`, `modifierStack.<id>.settings.offsetX` |
| [Effects and colors](editor-properties-effects.md) | Built-in effect slot numbers and colors by slot ID. Existing indexed paths remain compatible. Use the effect editor to change a slot’s type, order or identity. | `effectsChainById.<id>.params.radius` |
| [2D Particle Graph](editor-particle-graph.md) | Active numeric node inputs with no connected cable on that input | `particleEmitter.simulation.asset.parameters.emit.rate`, `particleEmitter.simulation.asset.parameters.gravity.acceleration.0` |

Switch the viewport to **Perspective** before changing Wires that drive spatial channels.

## Drive a visual wire from a State Machine

1. Create a [scene parameter](editor-state-machines-parameters.md) with a saved default. Select it as the source of your visual Wire, for example the Wire to a blur radius.
2. In the [State Machine](editor-state-machines.md), use a guard to decide when to transition and a **Set Parameter** (`setParam`) action to update the source value.
3. Run the event in Preview and inspect the target before and after the change. Visual Wires read live scene parameter values and can also read eligible layer channels evaluated by the active state’s Timeline.

## Wire a 2D Particle Graph

1. Open an active [2D Particle Graph](editor-particle-graph.md) and find an unconnected numeric input, such as an emitter’s rate or a gravity component. A connected socket takes its value from the upstream node.
2. As the Wire source, use a saved numeric scene parameter default or an eligible layer channel animated on an independent numeric Timeline. Set the target to the node input and check its unit, such as particles/s for emission rate or m/s² for gravity. The solver applies the channel’s built-in limits.
3. Compare fixed ticks in playback and after seeking. Open **Particle playback bake**, choose **Prepare / Re-bake**, then **Apply playback** and compare the same ticks. Each step reads the input at the emitter’s start time plus its local step time, so preview, seek and Bake sample the same sources.

![The Wire target picker shows the numeric emission rate input on the Spray emitter.](../../public/docs/screenshots/v060-wire-particle.jpg "With Amount set to 7, source * 3 yields 21 particles per second when the solver samples that value.")

The fixed-step profile excludes live State Machine parameter changes and events, state-owned Timeline tracks and live geometry drivers for physics colliders. A change to the Wire, its source value or its source track invalidates the previous Bake. [Particle nodes and property reference](editor-particle-nodes.md)

## Discover channels with MCP and SceneAPI

MCP’s `list_wire_parameters` and QuickJS `scene.wireParameters()` return `sceneParameters` and `layers`. Each layer entry has a `layerId`, `sources` and `targets`. Supply an optional `layerId` to narrow the layer list. Use the returned IDs, `propertyPath` and `valueType` for each endpoint.

- **MCP**. Run `list_wire_parameters` with `{ "layerId": "art" }` for a layer with ID `art`. Create with `add_parameter_wire`. For an existing Wire, use `edit_entity` with `collection: "parameterWires"` and `operation: "update"` or `"remove"`. Read the current scene with `get_scene` before a write and pass its revision as `expectedRevision` and its one-use `readToken`.
- **SceneAPI Script**. Use `scene.wire(sourceProperty, targetProperty, expression, options)`. Set `sourceLayerId` for a layer source and `targetLayerId` for the target. For a scene parameter source, pass its ID as `sourceProperty` and omit `sourceLayerId`. The editor infers types when the options omit them. [Scripting guide](scripting.md)

This QuickJS example uses an existing numeric scene parameter with ID `amount` and an existing layer with ID `art` containing a single eligible blur radius. With several matching slots, choose the exact discovered path for the slot you want.

```js
const { layers } = scene.wireParameters('art')
const radii = layers[0].targets.filter(ref =>
  ref.propertyPath.startsWith('effectsChainById.') &&
  ref.propertyPath.endsWith('.params.radius')
)
if (radii.length !== 1) throw new Error('Choose an exact effect slot radius')
const target = radii[0]
scene.wire('amount', target.propertyPath, 'source * 3', {
  targetLayerId: target.layerId,
  targetValueType: target.valueType,
})
```

## Save and export wired scenes

| Destination | Wire behavior |
| --- | --- |
| [Editable Scene JSON](export-project-json.md) | Stores the Wire and its endpoints. Reopen the project to continue editing the relationship. |
| [Raster export](export-images.md) | Uses the same frame evaluation as preview, including live modifier Wires. Export a test frame at the same time and with the same inputs. |
| [Lean Runtime JSON](export-runtime-json.md) | Rejects live modifier Wires because this format flattens the modifier stack. Use editable Scene JSON to deliver the relationships or raster output to deliver their visual result. |
| Web Player JSON | Declares `typed-wire-properties-v1` for typed color, vector and text Wires and stable-ID effect slot channels. Check the [receiving player’s version](runtime-downloads.md) for compatibility with this requirement. |

## Avoid conflicting drivers

Use one enabled Wire per target. A target owned by a live property expression or a modifier recipe may be unavailable. The editor rejects circular dependencies, including a chain that eventually reads its own target. Check at least two different input values to confirm the direction and scale of the result. [Motion bindings](editor-state-machines-bindings.md) also support direct range mappings.
