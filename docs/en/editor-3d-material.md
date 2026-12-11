# Assign and build PBR materials

The **Material** workspace lets you edit scene materials, link textures and preview the result on the model. Use **Graph** for typed connections and **Stack** for ordered material layers.

## Assign materials to objects, slots and faces

1. Select an object in the viewport or **Scene Explorer**. In **Modeling**, choose **Edit material**, or go directly to **Material** and choose the assignment to edit. An imported mesh can expose several material slots.
2. On an editable primitive, switch to **Edit Mesh** and select faces. Under **Face material**, choose an existing material or create a material for the selected faces. **Object surface** restores their use of the object's surface material.
3. Review the material's usage before editing a shared source. Editing the material affects its assignments. Use a separate material when only one assignment should change.

## Connect a material graph

1. Start from an editable PBR preset or edit the material's base color, roughness, metalness and other available PBR inputs.
2. Add nodes from **Node Library** or the graph menu. Place them on the graph and connect compatible output and input ports. Start with a bitmap and an explicit UV/channel selection, or try a procedural **Checker** or **Noise**.
3. Use channel extraction for scalar inputs, Mix and Composite for sampled colors, coverage masks for layered effects and normal decoding for tangent-space maps. Use **Layer Stack Output** to route a painted Texture Set into compatible inputs.
4. Inspect the node preview and the model under lighting. If a material uses a map on the wrong UV set, correct its channel binding and check the [UV Layout](editor-3d-uv.md) with a checker.

![The Material Graph output connected to Base Material next to the 3D Node Library](../../public/docs/screenshots/v060-3d-material.jpg "Use Node Library to add an input, then connect it to the material graph.")

## Prepare the material for delivery

Open [Export](editor-3d-export.md) and read the **GLB material report** for the result. It shows which inputs export directly, which are baked and which block the current profile. Save the editable Chorono project to keep the graph and Texture Set available for later changes.
