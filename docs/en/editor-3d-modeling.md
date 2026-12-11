# Model, navigate and light a 3D scene

Use **Modeling** to arrange primitives and imported objects, inspect geometry and set up the cameras and lights shared by the other 3D workspaces.

## Build and edit geometry

1. Open the viewport **Add** menu and choose **Box**, **Sphere**, **Cylinder**, **Cone** or **Plane**. Use the same menu to add an available model asset to the scene.
2. Select the object in the viewport or **Scene Explorer**. Use **Move**, **Rotate** or **Scale**, or edit the values in **Inspector**. Use **Isolate selection** to inspect a group of objects in a crowded scene.
3. For a supported primitive, choose **Edit Mesh** in the Inspector or from the viewport context menu. Use the mesh selection tools below to choose components, then inspect them or assign a [face material](editor-3d-material.md#assign-materials-to-objects-slots-and-faces). The **Modifiers** tab shows the base and current stack.
4. For an imported model, select its instance or node. If the model opens in inspection mode, enable part editing before changing supported node transforms or visibility.

![The 3D Modeling viewport with a selected box and its Bevel modifier settings](../../public/docs/screenshots/v060-3d-modeling.jpg "Use the viewport to inspect the geometry and the Modifiers tab to adjust the bevel.")

## Select mesh components

In **Edit Mesh**, choose **Vertex**, **Edge**, **Face**, **Border** or **Element**. The available selection commands appear in **Edit**, the viewport context menu and the **Inspector**. Use the Inspector to set **Vertex match** or **Face angle (°)** before running a command from any of those locations.

| Command | How to use it |
| --- | --- |
| **Grow Selection** and **Shrink Selection** | Work in Vertex, Edge or Face mode. Grow adds one ring of connected neighbors. Shrink removes selected components that touch an unselected neighbor. |
| **Invert Selection** | Selects the components you left unselected in the current mode and clears the previous selection. Border loops and connected elements stay grouped. |
| **Select Edges by Vertex** and **Select Faces by Vertex** | In Vertex mode, select the starting vertices. Choose **Any vertex** to match an edge or face with at least one selected vertex. Choose **All vertices** to require both endpoints of an edge or every corner of a face. The command switches to the matching component mode. |
| **Select Faces by Angle** | In Face mode, select one or more starting faces and set **Face angle (°)** from 0 to 180. The selection expands across shared edges, comparing each new face with its neighbor. On a planar patch, 0° selects connected coplanar faces. Disconnected faces stay outside the selection. |

Turn on **Ignore Backfacing** in the Inspector to limit viewport clicks and region selection to camera-facing components. **X-Ray selection** controls whether you can select through an occluding surface. With both on, you can select occluded components whose surfaces face the camera. These controls change the active selection without adding a geometry Undo step.

## Divide and navigate the viewport

Use **Viewport settings → Layout** to choose a one-, two-, three- or four-pane layout. Drag the dividers to resize panes. Each pane has its own **View source** and **Toolbar position**. Use an inspection view, a scene camera or a light view. The view cube switches directions and projection. Use **Frame selection** or Z to bring your selection into view.

Open **Guides**, **Framing**, **View depth** and **Measurement units** in Viewport settings to adjust the grid, safe area, aspect ratio, clipping and display units. **World dimensions** shows the bounds in scene units. Use **Calibrate instance** when you know the real length of an imported model along an axis.

## Set up cameras and lights

1. Choose **Add → Camera → Perspective** or **Orthographic**. Select the camera to edit its transform, projection and **Camera mode**. **Targeted** follows a target, while **Free** exposes yaw and pitch. Use **Use view for output** to adopt the current inspection view as an output camera.
2. Choose **Add → Light** and add a Directional, Point, Spot or Area light. Select it to edit its available color, intensity, position and aim controls. The viewport shows guides for cameras and lights, including Area Light coverage.
3. Switch to [Render](editor-3d-render.md) and choose the intended **Render camera** under **Camera and frame**. Viewport navigation and lighting guides are for inspection. The output uses the selected camera and the engine's supported lighting.

[3D workspace overview](editor-3d.md) · [Edit UV channels](editor-3d-uv.md)
