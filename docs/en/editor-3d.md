# 3D Modeling in Chorono Editor

Create independent 3D scenes, edit geometry and materials, animate a shot and render a still or sequence and export the current pose as GLB. These guides cover the **Beta** 3D workspace in Chorono Editor v0.6.0 for desktop.

## Start a 3D scene

1. Open **3D Modeling & Animation**, then choose **File → New 3D Viewport…**. Give the scene a name and confirm. Use **Open GLB / glTF** to start from an existing GLB or a glTF with embedded resources.
2. In **Modeling**, use the viewport **Add** menu to create a primitive or add a model. Select an object in the viewport or the **Scene Explorer**, then edit it in **Inspector**.
3. Choose **Apply & return**, then save the project from **File**. Double-click the scene under **Project → Scenes** to return to it.

## Use 3D inside a 2D composition

From the 2D layer Add menu, choose **Empty 3D Scene** or **Import GLB / glTF** to make a 3D layer. Double-click the layer or choose **Edit content** to open its 3D tools. Use **Apply & return** to put the edited content back into the composition.

In 2D **Properties → 3D box picture**, choose the default camera, a specific scene camera, the box camera or an imported image or video. A video follows composition time. The parent 2D layer still owns its position, size, opacity and timeline. The lean 2D runtime JSON profile omits 3D layers, so check the intended output before delivery.

## Choose a workspace

| Workspace | What you can do |
| --- | --- |
| [Modeling](editor-3d-modeling.md) | Build a scene with primitives, viewports, cameras and lights. |
| [UVW Map → UV Layout](editor-3d-uv.md) | Edit channels, project and unwrap faces, and pack islands across UDIM tiles. |
| [UVW Map → Texture Preview](editor-3d-texture.md) | Paint assignment-scoped texture layers, reproject channels and bake mesh maps. |
| [Material](editor-3d-material.md) | Assign PBR materials and connect textures and procedural nodes. |
| [IK / Rig](editor-3d-animation.md#draw-and-bind-a-3d-skeleton) | Draw and link a manual skeleton or test an imported rig. |
| [Animation](editor-3d-animation.md#animate-with-3d-clips) | Key scene objects and work with clips, the Dope Sheet and the Curve Editor. |
| [Simulation](editor-3d-simulation.md) | Build a 3D particle graph, inspect collisions and bake playback. |
| [Render](editor-3d-render.md) | Set the camera framing, preview camera cuts, compare render jobs and manage outputs. |
| [Export](editor-3d-export.md) | Assemble rendered clips on the timeline or export a posed GLB. |

## Find help in the editor

Open **Help → Helper Docs** and search for the 3D tool you are using. Search for **3D Simulation Helpers** to find the short guides for systems, emitters, colliders, inspection and Jobs & Bake. [3D Simulation Helpers](editor-3d-helpers.md)

[Desktop projects](editor-desktop.md) · [v0.6.0 release notes](../releases/v0.6.0.md)
