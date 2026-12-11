# Place and measure with Viewport Helpers

In **2D Graphics**, choose **Tools → Viewport Helpers…**. This opens a dock panel that can be moved like other editor panels. You can also select a helper from the viewport's **Add → Helpers** menu.

## Place and edit a helper

1. In **Measurement settings**, choose pixels, centimetres or inches. Set **Pixels per inch** for a physically calibrated ruler. Zoom changes how the overlay fits in the viewport. The measurement is calculated in composition coordinates.
2. Choose **Distance** under **Place a helper**. Click two points in the viewport to read the distance. Use snapping when you want the endpoints to align with the scene.
3. In **Saved helpers**, edit X/Y, colour or any size controls the selected helper exposes. Use **Lock** to protect its position and **Hide** to clear its overlay. The project stores the helpers and their bindings. Raster output contains the composition without the editor overlays.

![Viewport Helpers beside the composition with a saved distance measurement](../../public/docs/screenshots/v060-viewport-helpers.jpg "Choose a tool in the dock, then place its points on the canvas. The saved overlay shows the measured length.")

## Choose a measurement tool

| Tool | Placement and result |
| --- | --- |
| **Point** | Place one point. It can anchor [particle emission or scale](editor-particle-graph.md) and [fragment sizing](editor-destruction.md). |
| **Box** | Place two corners. Edit width and height in the saved helper. |
| **Circle**, **Radius**, **Diameter** | Place the centre and a second point. Circle shows the outline, Radius measures centre to edge, and Diameter displays the full width. |
| **Distance**, **Guide Line** | Place two points. Distance labels the separation. Guide Line provides a visible alignment line. |
| **Angle** | Click along the first ray, click the vertex, then click along the second ray. Read the angle where the two directions meet. |
| **Tangent** | Select a circle, spline or path. Click an origin outside the curve, then choose a highlighted contact point. |

## Add a field or collider

| Tool | Use in a simulation |
| --- | --- |
| **Ground** | Drag a rectangle or click opposite corners. Edit its X/Y, width and height before linking it as a static contact surface. |
| **Collider** | Place a rectangle, then keep **Collider geometry → Placed rectangle** or select a layer. The active simulation profile checks the selected geometry when preparing the solve. |
| **Gravity** | Draw an arrow from its origin. The starting magnitude is 9.81 m/s². Edit **Acceleration**, **Direction** and **Influence radius** before binding it. |
| **Wind** | Draw an arrow in the direction of the push. The starting magnitude is 1 m/s². **Influence radius** is in pixels. A zero radius applies the force everywhere. |

Check the usage label under a saved physics helper to see whether **Physics Scene** or **Particles** uses it. Assign helpers under [Physics → Rigid → Fields & Colliders](editor-physics.md#create-a-physics-scene) or in the appropriate Particle Graph node.

![The Wind Helper with acceleration, direction and influence radius visible in the 2D dock](../../public/docs/screenshots/v060-helper-wind.jpg "Edit a saved Wind vector here, then enable its binding in the Physics Scene or an eligible Particle Graph node.")

In the 2D scene, 0° points right and 90° points down. **Hide** clears the guide overlay while a bound field remains active. The binding refers to that helper's saved ID. If you remove an assigned helper, restore it with Undo or choose a new binding in the consuming panel. See the [2D Physics calculations](editor-physics-calculations.md#calculate-and-bind-force-helpers) for conversions.
