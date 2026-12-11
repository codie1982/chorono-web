# Edit linked images and sprites in Texture Edit

Use **Texture Edit** in the desktop header to browse editable textures, images and sprite sheets in the project. In **2D Graphics**, double-click an assigned static image on the canvas to edit it directly. You can also open an image from **Assets** or a linked texture from **Project**. For maps assigned to a 3D material, see [Texture Sets](editor-3d-texture.md).

## Create or open an image

1. Select a card in **Texture Edit** to open its document. Use **New texture / sprite** for a blank source or **Open source document** for an editable Chorono image package.
2. To start from a layer, select it in **2D Graphics → Properties** or **Quick Appearance**. Choose **Assign Image** to reuse an asset, **Import from File…** to assign an image, or **New Image…** to start from the layer's suggested dimensions. For a Mesh2D, use its **Mesh texture** assignment.
3. From **Assets** or **Project**, drop a static image onto a closed shape, spline or mesh to assign it. A drop onto empty canvas creates an image layer. The document opens at its native size up to 4096 pixels on each side, subject to the renderer's memory budget.

## Paint, mask and blend layers

1. Add a paint layer or fill layer in the layer dock. Choose a colour and use the canvas tools to edit it. With a sprite document, select the frame in the sprite matrix first.
2. Set a layer's opacity and blend mode and compare it against the layers below. Select its mask to paint visibility separately, then reselect the image layer to paint colour.
3. Switch the channel view when checking colour or alpha. The channel display changes the preview. The source and exported asset retain their full RGBA data.

![Texture Edit with its transparent canvas, paint tools and layer controls](../../public/docs/screenshots/v060-texture-edit.jpg "Paint on the canvas, then use the right dock to adjust the selected layer and inspect its colour.")

## Check scene and texture blend modes

In **2D Graphics**, overlap two visible layers and choose the upper layer's **Blend Mode** in Properties. Compare the composite on Canvas and after **File → Export… → PNG**. To blend paint layers inside the texture, open the asset in **Texture Edit** and choose a mode and opacity for the active image layer. Use **Apply & return** to commit the asset revision.

## Apply and return to the project

Use **Save as Asset** when starting in the library, or **Apply & return** when editing a linked 2D image. Layers that share the asset display the saved revision with their own placement and UVs. **Apply texture copy** is available in the scoped texture-copy workflow. Undo from the scene to restore the prior asset revision.
