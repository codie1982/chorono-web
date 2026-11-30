const version = 'Chorono Editor 0.6.0'
const beta = version + ' · 3D Beta'

export const motionWorkspaceCapture = {
  label: '2D Graphics',
  src: '/hero/editor-captures/2d-workspace.jpg',
  alt: 'The Make it yours project in 2D Graphics, with its canvas, layer timeline and inspector visible.',
  caption: version,
}

export const modelingWorkspaceCapture = {
  label: 'Modeling',
  src: '/hero/editor-captures/modeling-workspace.jpg',
  alt: 'The Chorono Robot model open in the Modeling workspace with its scene explorer, perspective viewport and inspector.',
  caption: beta,
}

export const modelWorkspaceCaptures = [
  modelingWorkspaceCapture,
  {
    label: 'UV',
    src: '/hero/editor-captures/uv-workspace.jpg',
    alt: 'The robot in the UV workspace with a selected mesh and its UV layout.',
    caption: beta,
  },
  {
    label: 'Texture',
    src: '/hero/editor-captures/texture-workspace.jpg',
    alt: 'The Texture workspace showing the robot material’s source texture and its 3D preview.',
    caption: beta,
  },
  {
    label: 'Material',
    src: '/hero/editor-captures/material-workspace.jpg',
    alt: 'The Material workspace with the robot preview and its editable material node graph.',
    caption: beta,
  },
  {
    label: 'Rig Setup',
    src: '/hero/editor-captures/rig-workspace.jpg',
    alt: 'The robot sample open in Rig Setup with its skeleton and rig tools.',
    caption: beta,
  },
  {
    label: 'Animation',
    src: '/hero/editor-captures/animation-workspace.jpg',
    alt: 'The 3D Animation workspace showing the robot, animation controls and timeline.',
    caption: beta,
  },
  {
    label: 'Export',
    src: '/hero/editor-captures/export-workspace.jpg',
    alt: 'The robot in the Export workspace with the 3D export controls open.',
    caption: beta,
  },
  {
    label: 'Render',
    src: '/hero/editor-captures/render-workspace.jpg',
    alt: 'The Render workspace showing the robot scene and the real-time GPU WebGL2 engine settings.',
    caption: beta,
  },
] as const
