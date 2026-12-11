Chorono Home Hero

hero.chorono.json is the portable editable project. Hero / master S profile is
the spline source of the UV mesh. Four panel groups contain three texture
variants each, with a shared S edge and one Drop Shadow effect per group.
Artwork controls the three crossfades on an 18-second loop. Hero focus
has an opening pose and four focus poses. The focused lane occupies 1152 of
1440 composition pixels at the bottom edge. The three collapsed lanes each
occupy 96 pixels there. The state machine uses 600 ms blends and the events
focus:Overview, focus:Render, focus:Motion, focus:Model and focus:Game.
Each focused pose has a native message group containing editable text and a
button with a click event. The hero_message_fade timeline defines the fade out
and the delayed fade in used by the site during focus changes.

hero.runtime.json is the native export with image assets referenced by their
site-scoped WebP assets. The editable project embeds its original textures. poster.webp is the web player's opening frame.
Chorono Player evaluates the artwork and message opacities. The site's Canvas
adapter clips proportionally scaled cover crops to the spline silhouette and
caches the drop shadow. In the editor, Mesh2D applies the group transform to
both the geometry and the UV texture.

The site reads the message text from the Chorono export and positions semantic
headings and links inside each visible panel. Chorono buttons emit events.
The site provides the destination URLs and keyboard navigation. Phones present
one gallery at a time with the same artwork opacity tracks.

mesh-sdk was bundled from chorono-editor src/lib/player/index.ts, checkout
3bb55056, with esbuild. To refresh it from the matching editor checkout:

  ./node_modules/.bin/esbuild src/lib/player/index.ts --bundle --format=esm --splitting --platform=browser --target=es2020 --minify --legal-comments=linked --out-extension:.js=.mjs --outdir=/path/to/mesh-sdk

Replace the complete mesh-sdk folder when changing the build.
