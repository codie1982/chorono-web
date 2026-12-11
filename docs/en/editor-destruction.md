# Fracture shapes and animate destruction

Open **2D Graphics → Window → Show Destruction** to add the dock. Work in **Geometry** for editable fragments, then open **Fracture Physics** to attach motion.

## Preview and apply a fracture

1. In **Geometry**, choose a supported source such as a closed shape, fixed-topology Mesh2D, closed spline or image.
2. Set the **Pattern** and its controls. Start with **Voronoi** for irregular cells, **Grid** for rows and columns, or **Brick** for staggered rows. Use **Angled**, **Wood** or **Glass** for a directional or radial structure.
3. Choose **Preview** to check the fragment boundaries and coverage. After changing a source or setting, run Preview again. Choose **Apply Fracture** to create an editable group. Use Undo to return to the original source view.

![The Destruction dock showing a Voronoi preview and the Apply Fracture command](../../public/docs/screenshots/v060-destruction-preview.jpg "Review the temporary geometry on the canvas before applying it to the project.")

## Inspect fragment colours and topology

In **View options**, enable **Fragment Colors** or **Fragment Topology** to inspect the applied geometry. Select a fragment directly in the viewport or under its group in **Scene Explorer**. The overlay shows fragment boundaries and selection while the artwork keeps its material and UVs.

## Choose a fracture pattern

| Pattern | What to set |
| --- | --- |
| **Voronoi** | Set the seed, fragment count and uniform or variable distribution. |
| **Grid** and **Brick** | Set rows and columns. Brick offsets neighboring rows. Adjust the angle as needed. |
| **Angled** | Set **Bands** and the cut angle. |
| **Wood** | Set the direction and elongation to shape the grain and splinters. |
| **Glass** | Pick a centre and set **Spokes** and the angle. |

Run **Preview** for the chosen pattern and check the coverage within the source before applying.

## Guide where fragments get smaller

Use **Variable** sizing and **Add Point** to place a local sizing guide. Set the point's influence radius, local density and sizing direction. Add a second point for another region, then preview where their influences meet before applying.

## Guide a fracture with a spline

For a crack along a line, choose or draw an open **Spline** and use its width and endpoint sizing controls. Use Noise or edit the spline points for an irregular curve. A density guide changes fragment spacing. A cut guide divides the surface when the line forms a valid cut through the source.

## Cut with a Mask Map

For an image-driven fracture, choose **Mask Map**. Select a project image or editable texture, with white crack lines on black. Check its threshold and gap settings, then preview the lines over the source. After editing the linked image in [Texture Edit](editor-texture-edit.md), preview again using the saved texture revision.

## Fracture a fragment again

To subdivide a single piece, choose that existing fragment as the source, select another pattern and run **Preview → Apply Fracture**. Check its UVs and the unaffected sibling pieces before saving.

## Trigger the fragments with physics

1. With applied geometry, open **Fracture Physics**. Use the same [Physics Scene](editor-physics.md) to define ground, other bodies and the motion of an impact object.
2. Choose a **Time** trigger for a scheduled break or **Impact** for a contact-driven event. Set the impact threshold for the latter. Use the Explosion controls to place the centre, radius and falloff of a push. Use bonds when pieces should stay in groups until an eligible break.
3. Run the physics preview. Check the frame before and after the trigger. Apply the bake and review the Timeline playback across that interval.

![Physics preview of an impact-driven fracture with the impact object and applied fragments](../../public/docs/screenshots/v060-destruction-impact.jpg "Inspect when the moving body triggers the fracture and which fragments move after the contact.")
