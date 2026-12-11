# Create and edit a Mesh2D

## Create or convert a 2D mesh

In **2D Graphics**, choose **Add → Mesh & Surface → Structured Grid** and drag between opposite corners. Hold Shift for a square. You can also use the mesh conversion available for eligible existing geometry. Set **Horizontal Segments** and **Vertical Segments** under **Properties → Transform** before establishing pins, skin or other bindings that depend on vertex identities.

## Select vertices, edges and faces

Open **Edit Mesh** and switch with 1 for Vertex, 2 for Edge, 3 for Face, 4 for Border or 5 for Object. Shift-select an edge or a face endpoint to extend a selection along the quad structure. Use **Edge Ring** or **Edge Loop** when there are multiple routes. In **Soft Selection**, edit falloff in local pixels and adjust Pinch or Bubble before transforming the selection. Use Border for outer edges and closed hole loops. In the appropriate mode, use the context menu for operations such as Flip, Fill or Delete.

## Split edges and edit faces

Use the **Edit Mesh** context menu for the active component mode. Split an edge to add geometry between existing vertices. In Vertex mode, **Weld** merges separate groups of points within the threshold. **Target Weld** moves the first point to the second. **Extrude** extends an eligible border corner and **Chamfer** cuts a supported convex corner.

## Smooth and subdivide the mesh

In **Edit & Modifiers**, choose an applicable smoothing or subdivision modifier. Inspect the result before collapsing the stack. Keep the original grid or rest mesh available while setting up UVs and deformation inputs.

## Map a texture to the mesh

1. Assign an image in **Mesh texture** or drag one from Assets onto the mesh.
2. Choose **Edit & Modifiers → Add modifiers → UV Map**. Adjust Offset, scale, rotation, pivot and Flip or move the viewport gizmo. Use the checker to spot a rotated or stretched projection.
3. Turn on **Tile** when the texture should repeat outside its original UV bounds. Leave it off when the area outside the source image should be transparent.

![Mesh Appearance open on the selected 2D mesh beside the modifier stack](../../public/docs/screenshots/v060-mesh-appearance.jpg "Use Mesh Appearance for texture placement and the modifier stack for UV projection.")

## Set deformation pins

Choose a supported fixed-topology mesh. Add pins on the vertices you want to hold or drive before previewing a deformation. For cloth, use **Physics → Cloth → Add Selected Mesh**, then set pins from the cloth controls. Set fixed pins for anchors or use an eligible moving pin target. See [Rope and Cloth](editor-physics.md#simulate-rope-and-cloth).

## Play a deformation clip

Preview the deformation from the owning simulation panel and apply its bake. Scrub the active Timeline and save the project to keep the rest mesh and baked playback available. Changes to topology or solver inputs can require recomputing the bake.

## Skin the mesh and add a dynamic mask

### Bind bones and paint skin weights

1. Use **Add → Bone** to draw the chain and select the mesh. In **Mesh Skin → Bind Bones**, select the applicable bones and create the rest binding.
2. Use **Weight Paint** to check and adjust how the selected bone deforms each area. Use **Pins** for the points that should stay attached. Pose the chain to check the mesh and its UVs before setting keys.
3. For an eligible two-bone chain, use a 2D target and adjust the joint limits. Test IK and FK poses before recording the motion. See [Link & IK](editor-properties-link-ik.md#set-up-two-bone-ik).

### Bake a Dynamic Mesh contact mask

For an object- or particle-driven surface reveal, assign the base and reveal textures. Add **Dynamic Mesh** in **Edit & Modifiers** and select the source. Choose a compatible scene target or a recorded Particle Graph emitter. Preview the mask and check the contact location in the mesh's UVs. Bake, save the contact texture as an asset, then bind it to the reveal. Use the baked target's original sample times when diagnosing a missing stamp. Re-bake the upstream particles if their physics recipe changes.

![A Dynamic Mesh example with two textures visible through a UV surface mask](../../public/docs/screenshots/v060-dynamic-mesh.jpg "The base texture and revealed texture are drawn on the same mesh using the surface mask.")
