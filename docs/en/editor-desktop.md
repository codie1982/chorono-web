# Work with projects in the desktop editor

Use Chorono Editor v0.6.0 for desktop to keep a 2D composition, independent 3D scenes and their assets in one folder project.

## Create or open a project

1. Open **Home** to see the Project Center. Create a folder project there, choose **Open Project Folder…**, or return to a recent project.
2. Open **2D Graphics** for the composition, layers and timeline. Open **3D Modeling** to create or reopen an independent 3D scene in the same project.
3. Open **File → Save Project** to save to the project folder. **Save as Folder Project…** creates a folder copy. **Save Project Version** records a separate version for an open folder project.
4. To exchange a single editable file, use **Save Scene JSON** and reopen that copy before sharing it.

## Find and organize scenes

The Project panel lists 3D scenes under **Scenes**, even before the first folder save. Double-click a scene or press Enter to open it. Use F2 to rename it. Expand **Models**, **Textures** or **Images** to find assets assigned to the scene. Those folders are also accessible on disk after saving the folder project.

## Find help while editing

Open **Help → Helper Docs**, then search for a tool such as `UV`, `Texture Bake` or `3D Simulation Helpers`. Choose a result to read its quick steps and open the full web guide. Where available, use the help icon in the active workspace to go straight to that guide.

Use the **Window** menu to restore visible panels. The Timeline and supported panels can also open in a separate application window and dock back into the editor.

## Render a 2D composition

Open **2D Graphics → File → Export… → Render**. Select the timeline or work area, then set the resolution and frame rate. Use the still image option for a PNG frame. For video, the desktop build can encode an H.264 MP4 when integrated Chorono Render is available. If it is unavailable, use the PNG sequence ZIP fallback. The current MP4 profile is video only and composites transparency on black.

[Desktop app](/desktop) · [3D Simulation Helpers](editor-3d-helpers.md) · [Save an editable project](export-project-json.md) · [Start a 3D scene](editor-3d.md) · [Transfer 2D animation](export-editable-formats.md)

[2D Timeline and editing tools](editor-desktop-2d-authoring.md) · [Texture Edit](editor-texture-edit.md) · [Physics Scene](editor-physics.md)
