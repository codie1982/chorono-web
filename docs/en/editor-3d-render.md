# Render a frame or animation from a 3D scene

Open a scene in **3D Modeling & Animation**, then choose **Render**. Use **Render View → Scene View** to frame the shot and **Render Queue** to review finished frames. Use **Export** to deliver a render or assemble several outputs on the timeline.

## Set a render camera

1. In [Modeling](editor-3d-modeling.md#set-up-cameras-and-lights), add a scene camera. In **Render settings → Camera and frame**, choose it under **Render camera**. Use **Add Camera from View** if the scene has no camera yet.
2. Set the output width and height, or choose an **Image**, **Film** or **Social** size and apply a scale multiplier. In **Scene View**, **Safe Frame** follows that aspect ratio and dims the surrounding area. Use **Viewport settings → Framing → Show Safe Frame** to toggle the guide.
3. Click a camera thumbnail to return the viewport to that camera's saved framing. Use **Set camera from viewport** when you want to save the current viewpoint to the render camera.
4. With the viewport focused, press **C** to view the selected camera or open the scene camera list. Press **Shift+C** to create a camera from the current view. Change these defaults in **Window → Settings… → Shortcuts**. Custom bindings are saved in your editor profile.

![Scene View with a triangle dimmed outside Safe Frame and the Camera 1 thumbnail at the right](../../public/docs/screenshots/v060-3d-render-safe-frame.jpg "The triangle stays visible around the output frame. Click the camera thumbnail to return to its saved framing.")

Choose a **Render engine**, then set its quality and **Environment and HDRI** options. For a still, choose **Range → Source range → Current frame**. For a single-camera animation, choose **Animation** and set the first frame time, FPS and frame count.

For a transparent model pass, select the model in **Scene Explorer**, choose **CPU · Embree** as the engine and set **Objects** to **Selected model · transparent**. Use **Scene without selected model** to render the matching base pass for the [Export timeline](editor-3d-export.md#edit-rendered-clips-in-the-export-timeline).

For scenes with particles, [apply a 3D particle bake](editor-3d-helpers.md#bake-and-render-3d-particle-playback) covering the render range. Prepare a new bake after editing a simulation source.

## Preview and render a camera sequence

1. In **Render settings → Range → Source range**, select **Camera sequence** and set **Frames per second**. The first shot row opens automatically.
2. Choose a camera and enter the **start frame** and **end frame** for each shot. Source frame numbers start at 0. Use **Add shot** for another cut and the up or down arrow to change delivery order.
3. Select **Play sequence** to watch the cuts in **Scene View**, or drag **Sequence preview frame** to check a specific frame. The readout shows the camera name and source frame. Select **Exit preview** to return to the previous view.
4. Select **Render camera sequence** to render the ordered shots as one job. Select the finished job and scrub its frames to inspect the camera and source frame at each cut. **Rerender…** brings the shot order and ranges back to Render settings.

When one shot ends where another starts, the starting shot gets that boundary frame. For example, Camera 1 at 0–10 followed by Camera 2 at 10–20 produces 21 frames. Camera 2 takes over at source frame 10.

![The Camera sequence preview on Camera 2 at source frame 20 with two shot rows and the preview slider](../../public/docs/screenshots/v060-3d-render-camera-sequence.jpg "Play the shots or move the slider to inspect a cut before starting the render.")

## Review render jobs and export

1. In **Render View → Render Queue**, select a job tile to inspect its output. Scrub a sequence with the frame slider. Use **Cancel job** for an active render or **Resume job** for a cancelled, failed or interrupted job.
2. To compare jobs, hold **Shift** and click or use **Shift+Left/Right Arrow** to select a range. Use **⌘-click** on macOS or **Ctrl-click** to toggle individual jobs. The comparison pane shows the first completed frame from each selected job, its dimensions, frame count and image size.
3. Select one job and choose **Open Export** to deliver it or [add it to the Export timeline](editor-3d-export.md#edit-rendered-clips-in-the-export-timeline).

![Render Queue comparing four selected outputs with image sizes and a temporary file total](../../public/docs/screenshots/v060-3d-render-queue.jpg "Shift-select a range or toggle individual jobs to compare their first completed frames.")

## Manage render output and temporary files

- The **images** total shows the size of the selected jobs' rendered frames, including raw data where available. **Temporary files** counts the queue's temporary captures, rendered frames and intermediate files.
- In a folder project, use **Save to project** on a completed render or enable **Save outputs to project automatically** in Render settings. Saved renders appear under **Render Output** in the Project tree and remain available to clips that reference them.
- Use the Trash button on a tile for one job, or **Move selected to Trash** for a batch. The confirmation lists jobs eligible for the macOS Trash and explains each blocked item. Finish or cancel a running job first. For a job used by an Export timeline, remove its referenced clips before moving the output to Trash.

## Render a 3D layer through MCP

In a [connected editor](connect-ai-agent.md), use `start_model3d_render` with a 3D layer ID and a composition time in milliseconds. This still-image workflow uses the locally running Chorono Render service and an output-enabled scene camera. Query the returned job ID with `get_model3d_render_job` or cancel with `cancel_model3d_render`. A completed job reports the saved image and any warnings. Use the [2D composition export tools](export-overview.md) for the composed frame or sequence.
