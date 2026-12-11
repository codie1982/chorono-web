# Use the v0.6.0 desktop 2D authoring tools

Open **2D Graphics** to work with composition viewports, layer geometry and Timeline. The desktop shell's **Window** menu opens optional panels and restores layouts.

## Manage the viewport and dock

1. Choose **File → New 2D Viewport…** to add an independent composition to the project. Use **Viewports** to choose a scene by its preview. Choose **Mosaic** to preserve the visual proportions of wide and tall previews, or **Grid** for equal cards.
2. Use **Window → Layouts** to choose an animation layout. Drag a dock tab to place its panel and use **Tools → Viewport Helpers…** to restore the helper dock. Move the viewport toolbox by dragging its handle to the desired edge.
3. Open **File → Export…** to choose the format and its settings. Use **File → Save Project** for the editable project. **+ Layer** in Timeline opens the layer palette. Drag from a toolbox handle or a dock tab to reposition the interface. Drag inside an editable field to select its text.

![The 2D Viewports gallery showing composition previews in a mosaic layout](../../public/docs/screenshots/v060-2d-viewports.jpg "Open an existing composition from its card or add a viewport from the gallery toolbar.")

## Move and reset Quick Appearance

Enable Quick Appearance in **Window → Settings… → Viewport**. Drag the panel header to reposition it. Click **X** to close it or right-click **X** to reset its position. With the control focused, press Home to reset it or use the arrow keys to move it. Reopen it with **Show Quick Appearance** in the viewport context menu. Close the menu by clicking outside it or pressing Esc. Check the editor notification when a command reports an error.

## Set a 2.5D view and output camera

In the viewport view menu, choose **Perspective** to show depth tools. On a compatible mesh, open **Vertex depth · 2.5D** to edit Z and the depth range. Select **Flat** when you want the flat view. Set the saved scene camera and **Perspective Output** separately when exporting perspective framing.

## Navigate and record in Timeline

### Navigate the ruler and minimap

Drag inside the minimap interval to pan. Drag either end to zoom the timeline. Hold Cmd/Ctrl while scrolling to zoom around the pointer, or Shift to pan horizontally. The ruler switches to frame labels at 2×. Click or scrub the ruler to seek. Drag a key or selection body to move it, or drag the end of a selection to retime it.

### Record and edit keys

Select a layer, put the playhead at the starting time and use **Set Key**. Move to another time, change the pose and key it again. In **Manual**, a viewport move can offset the position path without writing keys. Use **Motion Path → Add Key** or **Set Key** for an explicit key. **Auto** writes eligible edits at the active time. **REC** records supported viewport moves while playback runs and outlines the viewport in red.

Click a supported property's diamond to add a key at the active time. Click again to remove that key. Right-click the diamond for the previous and next key and the applicable remove action. The active Timeline determines which track is edited.

![The 2D Timeline showing its minimap, playhead and colour-coded tracks](../../public/docs/screenshots/v060-2d-timeline.jpg "The main ruler and minimap show the same time. Property colours identify animated channels.")

## Edit a spline and its modifier stack

### Draw and finish a spline

Use **Pen** or **Draw Line**. Set the fill and **Solid** stroke under Appearance and compare the edit guides over dark and light strokes. Use **Continue** from an open end or start a new line. With **Auto Close** enabled, Esc closes a new line with at least four distinct points. Use **Measurement Helpers** for dimensions when selecting a spline outside sub-object editing.

### Choose spline component tools

Select a spline and open **Edit & Modifiers → Edit Spline · Source**. Use **Point** for anchors and handles, **Edge** for segments and **Object** for a contour. In Edge mode, choose a **Segment Type** or use Split, Add Point, Refine and Divide edges. Enter the applicable percentage or number of divisions in the Edge group. The viewport context menu and Quick tools follow your active mode.

### Change spline topology

On a sharp corner, drag the round handle to fillet it, or start the drag with Cmd/Ctrl for a chamfer. Check the dashed preview before releasing. Use **Weld** and its displayed tolerance radius to join nearby points in groups. **Target Weld** uses the explicit target and allows reversal. **Break** splits the selected interior points. **Fuse** moves points together while retaining their individual links.

In Edge mode, choose **Trim** to remove a section or **Extend** to meet another edge, then select the target. Use **Connect edges** on two selected edges. Use Esc to exit the active tool. Use Undo to revert an applied geometry change.

### Animate spline points and handles

In Point mode select the points and key their local X/Y positions. Move to another time, drag a point or eligible Bézier handle, then use **Set Key** or the applicable **Auto** or **REC** mode. Changing between supported point types preserves position keys. Deleting a point removes its invalidated point and handle channels. Undo restores the point and its corresponding keys.

### Edit the source and result

Use the **Source** row to edit the underlying spline or mesh. Select a modifier or effect row to edit its settings and inspect its result in the viewport. The settings open for the selected row, including after adding a new slot. When a slot exposes Quick settings, they edit the same values as the dock.

### Adjust and collapse the stack

Use the stack for live parameter, enable and ordering changes. For a scoped **Noise** or **Zig Zag**, first select the intended spline edges. Adjust the supported seed, frequency or amplitude settings and use the parameter diamond for eligible fields. **Collapse stack** commits the result as editable geometry. Remove modifier keys before collapsing a keyed stack. If **Rebuild from Source** is available for an overridden source, use it to regenerate the original geometry.

![A selected spline in Edit & Modifiers with the live modifier controls open](../../public/docs/screenshots/v060-spline-stack.jpg "The source spline remains editable in the first stack row. Select a modifier row to adjust its result.")

## Duplicate layers and bake motion trails

Use **Edit → Clone Tool**, **Array Tool** or **Array Along Path**. Choose whether copies are independent or instances, and preview placements before applying them. A path array can use the source angle, the tangent or the normal. For an animated layer, open **Effects → Motion Blur**. **Bake Motion Blur** creates editable delayed trails on eligible layers with direct transform keys. **Clear Motion Blur Bake** restores the live effect. Compare the baked look against the live preview. See [Arrays](editor-layers-arrays.md) and [Effects](editor-properties-effects.md).
