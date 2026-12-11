# UV editing, unwrapping and UDIM packing

**UVW Map → UV Layout** edits how a native primitive or an imported mesh maps to a texture. The viewport and **UV Layout** show the same point, edge, face or island selection.

## Create and project a UV channel

1. In **Modeling**, select a primitive or an imported mesh. Open **UVW Map → UV Layout** and choose its mesh and channel in the Inspector. Create a channel if the surface needs separate coordinates for another texture.
2. Select the faces to project. In the projection controls, choose **Planar**, **Box**, **Cylinder** or **Sphere**. Choose a frame and adjust the projection in the viewport.
3. Preview with the checker or a reference image. Apply the projection when orientation and scale look right. In **Material**, bind the relevant texture node or slot to the channel you edited.

![The UV workspace showing a robot mesh and its selected island in UV Layout](../../public/docs/screenshots/v060-3d-uv.jpg "The viewport and UV Layout show the mesh and its texture coordinates together.")

## Cut seams, unwrap and relax islands

Use edge selection to cut or join seams. **Stitch** positions neighboring seam sides. **Weld** makes eligible UV points share a coordinate and continue to move together. Use **Pins** to anchor selected UVs. Hard pins hold their points in place. Soft pins guide the solver with adjustable influence.

In **Unwrap**, start with **Automatic (LSCM + convex)** or choose LSCM, ABF++, ARAP, SLIM or Convex. **Preview unwrap** shows the result before you apply it. **Live Unwrap** previews eligible pinned changes while you move a pin. Use **UV Relax** for a constrained adjustment or the local **Relax** and **Unfold** brushes for a small area. For a connected patch of logical quads, set an active quad and use **Quad Flow** to propagate its layout across the chosen directions.

## Check and pack the layout

- Use the atlas transform controls to move, rotate, scale, align, mirror or snap the selection in UV or pixel space.
- Inspect **UV Quality** for overlaps, stretch and texel density. Calibrate the model's scale before comparing physical density across objects.
- Open **Pack UV Islands** and choose a contour or bounding-rectangle fit. Set the destination tiles, per-tile resolutions, padding and optional mip clearance. Use independent island locks and rigid or stack groups for arrangements you want the packer to respect.
- Choose **Preview pack** and inspect the output. In a quality search, **Stop pack search** retains the best validated candidate. Continue the search from that checkpoint, apply the candidate or cancel the preview.

The atlas can display reference textures and multiple linked images per UDIM tile. See [Texture](editor-3d-texture.md) for painting and baking, and check the [GLB report](editor-3d-export.md) before delivering a material that samples several tiles.
