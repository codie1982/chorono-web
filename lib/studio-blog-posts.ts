import type { BlogPost } from './blog'

/** Editorial drafts for entry into the CMS, which supplies the published blog. */
export const studioBlogPosts: BlogPost[] = [
  {
    slug: 'chorono-0-6-0-2d-3d-animation-studio',
    title: 'Chorono 0.6.0 | A 2D and 3D Animation Studio',
    headline: 'Chorono 0.6.0 brings 2D and 3D into one project',
    category: 'Studio releases',
    description: 'See what changed in Chorono 0.6.0 Early Access, from editable 2D motion graphics and native 3D scenes to particle Bake and camera renders.',
    intro: 'A title sequence may start with typography and end with a modeled object under a moving camera. In Chorono 0.6.0, both parts can live in one desktop project. Open 2D Graphics for the composition and 3D Modeling for the scene, then render the part you need to review.',
    published: '2026-12-11T12:00:00Z',
    image: '/docs/screenshots/v060-3d-modeling.jpg',
    imageAlt: 'An editable mesh selected in Chorono Editor’s 3D Modeling workspace.',
    imageWidth: 1440,
    imageHeight: 900,
    sections: [
      { id: '2d-graphics', heading: 'Keep text, shapes and timing editable', blocks: [
        { type: 'text', text: 'Use 2D Graphics for animated titles, motion graphics and interface motion. Edit paths with the spline tools or work with structured Mesh2D geometry. Use the Timeline to set and retime the properties you want to animate. A late copy change stays a text edit, so you can review the timing without rebuilding the scene.' },
        { type: 'links', items: [{ href: '/motion-graphics-software#example', label: 'Play an editable motion graphics example' }, { href: '/docs/editor/desktop/2d-authoring', label: 'Read the 2D authoring guide' }] },
      ] },
      { id: 'native-3d', heading: 'Build and animate a 3D scene', blocks: [
        { type: 'text', text: 'Start an independent scene in 3D Modeling. Block out the mesh, prepare its UVs and materials, then set up a rig or animate a clip. A 2D composition can also contain a 3D layer. Open that layer for editing and use Apply & return to continue working on the surrounding typography or shapes.' },
        { type: 'text', text: 'For particle motion in 3D, start with a continuous or burst emitter and a static collider. Inspect the hits, then bake the approved playback before rendering.' },
        { type: 'links', items: [{ href: '/docs/editor/3d', label: 'Explore native 3D authoring' }, { href: '/docs/editor/3d/simulation', label: 'Read the 3D particle simulation guide' }] },
      ] },
      { id: 'review-and-render', heading: 'Review the source and the rendered result', blocks: [
        { type: 'text', text: 'Save the folder project so that editable scenes and assets stay together. For a 3D shot, choose an output camera and render a test frame. Check its framing and materials in the Render Queue, then render the frame range or camera sequence you need.' },
        { type: 'text', text: 'Try a small project first. Make a short 2D title, add a simple 3D object and save. Reopen the project, change one keyframe and render again. That checks the path from your first edit to a repeatable output.' },
        { type: 'links', items: [{ href: '/download', label: 'Download Chorono Editor' }, { href: '/docs/releases/0.6.0', label: 'Read the complete v0.6.0 release notes' }] },
      ] },
    ],
  },
  {
    slug: 'animate-3d-object-in-2d-composition',
    title: 'Animate a 3D Object in a 2D Composition | Chorono',
    headline: 'Animate a 3D object inside a 2D title',
    category: '2D and 3D workflow',
    description: 'Build an editable title with a turning 3D object in Chorono. Learn when to use a 3D layer, how to review timing and how to save the project.',
    intro: 'For a product intro, try pairing a flat headline with a turning 3D object. Keep the type in the 2D composition and edit the object in its own 3D layer. This walkthrough uses a four-second title so you can check both parts in one pass.',
    published: '2026-12-11T12:05:00Z',
    image: '/docs/screenshots/v060-2d-viewports.jpg',
    imageAlt: 'Chorono Editor’s desktop 2D Graphics workspace with composition viewports and editing tools.',
    imageWidth: 1440,
    imageHeight: 630,
    sections: [
      { id: 'block-the-title', heading: 'Block the text and timing in 2D Graphics', blocks: [
        { type: 'text', text: 'Create a desktop folder project and open 2D Graphics. Add a text layer and a shape for the background. Set the duration to four seconds. Place the title in the left half of the frame and leave the right half open for the object. Use two keys to bring the title into place during the first second.' },
        { type: 'links', items: [{ href: '/docs/editor/desktop/2d-authoring#record-and-edit-keys', label: 'Learn to record and edit keys' }] },
      ] },
      { id: 'make-a-3d-layer', heading: 'Give the object its own 3D layer', blocks: [
        { type: 'text', text: 'From the layer Add menu, choose Empty 3D Scene or import a GLB or glTF. Open the layer with Edit content. Give the object a clear silhouette and add a short rotation in a 3D clip. Start with the object turned slightly away from the viewer, then finish at an angle where its front and one side are visible.' },
        { type: 'text', text: 'Choose Apply & return. With the object back in the 2D composition, scrub the title entrance and check that the turning object leaves enough room for the text. Adjust its timing or placement if the movement draws attention away before the title is readable.' },
        { type: 'links', items: [{ href: '/docs/editor/3d#use-3d-inside-a-2d-composition', label: 'Read how 3D layers work in a 2D composition' }, { href: '/docs/editor/3d/animation', label: 'Set up and keyframe a 3D clip' }] },
      ] },
      { id: 'check-before-export', heading: 'Reopen and check the result before export', blocks: [
        { type: 'list', items: [
          'Inspect the first readable title frame, the fastest part of the turn and the final hold.',
          'Save the folder project and reopen it. Change a word and confirm the 3D layer still opens for editing.',
          'Choose render or export from the 2D composition and inspect the file in its destination before delivery.',
        ] },
        { type: 'links', items: [{ href: '/docs/editor/desktop#render-a-2d-composition', label: 'Render a 2D composition from the desktop studio' }, { href: '/download', label: 'Download Chorono Editor' }] },
      ] },
    ],
  },
]
