# Paint textures and bake normal and AO maps

Use **UVW Map → Texture Preview** to paint or bake maps for a selected material assignment. A **Texture Set** owns the channel images and editable layers for that assignment and references one of the mesh's [UV channels](editor-3d-uv.md).

## Create a Texture Set and paint

1. Select the object and material assignment, then open **UVW Map**. Expand **Texture Set and bake tools** and choose **Create Texture Set**. Choose its **UV channel**, map and tile in **Texture Preview**. Base Color uses sRGB. Normal, roughness, metalness and AO are data maps and use linear values.
2. Link a project image where needed. Use **Edit Texture** for the editable texture document or add a **Paint Layer**, **Fill Layer** or **Group** from the Texture Set controls.
3. Paint in the 2D preview or enable the surface brush and paint directly on visible 3D faces. A surface stroke can cross UV seams. Use **Polygon Fill** to target a triangle, polygon, UV island or linked mesh.
4. Use paint masks, Face IDs or coverage from an earlier layer to limit the stack. Reorder layers, choose isolated or pass-through groups, and save reusable brush presets in the set.
5. In [Material](editor-3d-material.md), use **Layer Stack Output** for explicit map connections from the Texture Set. A simple assignment can preview its Base Color map in Texture Preview. Inspect the active material and map when switching back to the 3D view.

![The Texture workspace with a checkered mesh, the current texture tile and its paint layer](../../public/docs/screenshots/v060-3d-texture.jpg "Paint on the 3D surface or work in Texture Preview for the selected map and tile.")

## Reproject a texture to another UV channel

Choose a supported Base Color or normal map and open the reprojection controls. Select a destination UV channel and preview the result before applying it. Check UV orientation, seam padding and shallow angles. This operation works from the base tile in this build. Reprojection saves a derived copy and keeps its source channel and image available for further edits.

## Bake normal and AO maps

1. Select the low-resolution target assignment and choose the destination tile in **Texture Preview**. Its configured resolution is the final bake size.
2. Expand **Texture Bake** and **Choose high mesh**. Use **Preview bake cage** and adjust the inward and outward reach until the cage covers the intended high-mesh detail.
3. Choose **Bake normal map** to transfer tangent-space detail or **Bake AO map** to capture local occlusion. Compare the preview and hit coverage. Set the AO distance for the scale of the model.
4. Apply the map to run the full-resolution bake when needed. Wait for it to finish before saving or exporting. Review the material and [GLB report](editor-3d-export.md) for the active assignment and tile.
