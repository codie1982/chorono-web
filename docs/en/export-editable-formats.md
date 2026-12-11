# Transfer editable Lottie and After Effects animation

The v0.6.0 desktop development build can transfer supported 2D layers and keys through Lottie JSON, dotLottie and the Chorono Bridge for After Effects. Keep a [Chorono project](export-project-json.md) as your source copy and review the format warnings before delivery.

## Exchange Lottie JSON and dotLottie

1. In **2D Graphics**, open **File → From File…** and choose a Lottie JSON or `.lottie` file. For a dotLottie package with several animations, choose one in the import preview.
2. Select the imported timeline and edit a supported object or transform key. The editable profile covers shapes, solid fills and supported position, rotation, scale and opacity keys. dotLottie adds linked PNG, JPEG and WebP still images for the selected animation.
3. Open **File → Export…**, select **Lottie JSON** or **dotLottie (.lottie)**, choose a timeline and use **Work area only** when you want the marked interval. Export writes one animation per file. The dotLottie export uses the v2 package format.
4. Reimport the exported file or open it in the receiving player and compare timing, layering and a representative frame. Review warnings for unsupported features such as expressions, masks or effects.

## Transfer an After Effects composition

1. In **2D Graphics**, choose **File → Export… → After Effects Project** and download `ChoronoBridge.jsx` from the export dialog. Choose the timeline and use **Export package** to save the transfer file.
2. In After Effects, run the bridge and choose **Import Chorono package**. Open the resulting composition and use **Save As** in After Effects. Keep the linked media folder with the `.aep` project when the package contains footage.
3. For the reverse direction, select an active After Effects composition, run the bridge and choose **Export active composition**. Open the resulting `.chorono-ae.json` through **File → From File…** in Chorono. Review the imported layers, keys and warnings.

[2D output formats](export-overview.md) · [Desktop projects](editor-desktop.md)
