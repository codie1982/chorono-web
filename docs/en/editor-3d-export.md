# Export 3D renders and scene files

Use the **Export** workspace to deliver images and video from finished render jobs. Use **File → Export 3D file…** to deliver geometry such as a GLB at the current pose.

## Deliver a completed render

Select a finished job in [Render Queue](editor-3d-render.md#review-render-jobs-and-export) and choose **Open Export**, or choose **Export** from the scene workspace and pick a render from **Render Outputs**. The **Output** panel offers PNG, JPEG or WebP for a frame, and PNG sequence ZIP, MP4/H.264 or WebM/VP9 for an animation as supported by the job. Use RAW when the job produced raw output.

## Edit rendered clips in the Export timeline

1. In **Render Outputs**, use **Add to timeline** on a finished render to place a clip in the composition. A new single-frame render holds for **2 seconds** at the composition frame rate, or 60 frames at 30 fps.
2. Select the still clip and drag either edge to adjust its duration. With an edge focused, press the left or right arrow key to move it by one frame. For an exact value, use **Clip settings → Still duration (frames)**. Timeline clips on the same layer can meet at an edge. Saved clips keep their existing duration when reopened.
3. To composite a transparent model pass, place the scene render in **Base** and the cutout in **Object**. Use **Align to base** when the camera and frame size match. Preview the result in the center panel and scrub the timeline to check the timing.
4. Under **Delivery**, set the name, size and format, then choose **Export composition…**. Choose a PNG of the current frame, a PNG sequence ZIP, MP4/H.264 or WebM/VP9.

![Export timeline with a selected rendered still and a duration of 60 frames in Clip settings](../../public/docs/screenshots/v060-3d-export-still.jpg "At 30 fps, a newly added still starts at 60 frames. Use either clip edge or the Still duration field to resize it.")

## Video Editor roadmap

The standalone **Video Editor** is planned for **v0.10.0**. Its scope includes media and audio tracks, transitions, titles and masks. In v0.6.0, the Export timeline assembles rendered stills and sequences from the current 3D scene.

## Review and export the scene

1. Save the source project. Set the pose and output camera, and check the objects that should be visible.
2. Choose **File → Export 3D file…**. Select **GLB** in **3D file format** and read the **GLB material report**. Inspect direct mappings, baked outputs and warnings for the materials used in the scene. Save the report as JSON when you need those diagnostics alongside the asset.
3. Resolve any blockers. If maps need to be packed into the same GLB texture, give them compatible UV coordinates and transforms. Check multi-tile UDIM materials and procedural graph branches against the reported capabilities.
4. Enter a **File name**, choose **Export GLB** and save the file. Reopen it in the receiving application and check the object pose, UV bindings and textures.

GLB carries the evaluated pose and supported geometry, materials, camera and lights. Keep the Chorono project for editable clips, UV sources, the material graph and Texture Set layers. Other 3D file formats depend on the converters installed with the app.

![The 3D file dialog with GLB selected and the material report below](../../public/docs/screenshots/v060-3d-export.jpg "Review the material report before exporting a posed GLB.")
