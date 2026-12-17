Chorono Home Hero

hero.chorono.json is the portable editable project. Hero / master S profile is
the spline source of the UV mesh. The Image, Motion, Model and Game groups
represent Chorono Image Edit, 2D Animation, 3D Animation and Game.
Each group has three textures and a separate reveal mask. The three dividers
are S curves in focus_home. Each focus timeline moves the Bézier handles
onto the vertical axis of the mask and its matching luminous edge. The masks
move independently of the artwork, which scales uniformly on both axes.
Artwork controls the three crossfades on an 18-second loop. Hero focus
has an opening pose and four focus poses. The focused lane occupies 1152 of
1440 composition pixels at the bottom edge. The three collapsed lanes each
occupy 96 pixels there. The state machine uses 900 ms blends and the events
focus:Overview, focus:Image, focus:Motion, focus:Model and focus:Game.
Each focused pose has a native message group containing editable text and a
button with a click event. The site holds the 600 ms hero_message_fade timeline
between fade-out and fade-in while the desktop panels move. Phones play the
same fade without the hold.

hero.runtime.json references site-scoped WebP assets. The editable project
embeds its original textures. poster.webp is the web player's opening frame.
Chorono Player evaluates the artwork and message opacities. The site's Canvas
adapter eases the panel geometry and each image's cover size together over
the full focus transition. It reads the mask positions and handle offsets
from the focus timelines. Keep the handle heights at one and two thirds
of the stage height so pointer hit tests and label positions stay aligned.

ChoronoSplineHero.tsx handles hover, mode descriptions, links and keyboard
navigation. Each mode keeps its own text as the artwork changes. The project
has editable messages for each mode. Phones present one gallery at a time.

mesh-sdk was bundled from chorono-editor src/lib/player/index.ts, checkout
3bb55056, with esbuild. To refresh it from the matching editor checkout:

  ./node_modules/.bin/esbuild src/lib/player/index.ts --bundle --format=esm --splitting --platform=browser --target=es2020 --minify --legal-comments=linked --out-extension:.js=.mjs --outdir=/path/to/mesh-sdk

Replace the complete mesh-sdk folder when changing the build.
