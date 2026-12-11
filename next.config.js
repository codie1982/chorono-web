/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    outputFileTracingIncludes: {
      // The dynamic detail and download routes read these reviewed files at runtime.
      '/animations/\\[slug\\]': [
        './public/examples/codex-loading-loop.chorono.json',
        './public/examples/first-animation.chorono.json',
        './public/examples/one-bar-every-beat.chorono.json',
        './public/examples/one-bar-every-beat.mp4',
        './public/examples/one-bar-every-beat.prompt.txt',
        './public/hero/motion-crew.chorono.json',
        './public/hero/motion-crew.png',
        './public/hero/motion-crew-project.zip',
      ],
    },
  },
  async redirects() {
    return [
      { source: '/desktop', destination: '/download', permanent: true },
      // The session API still returns browsers to this former page.
      { source: '/account', destination: '/', permanent: false },
      { source: '/agent-skills/examples', destination: '/animations/skills', permanent: true },
      { source: '/agent-skills/examples/small-wins', destination: '/animations/style-animations/small-wins', permanent: true },
      { source: '/animations/style-animations/one-bar-every-beat', destination: '/animations/one-bar-every-beat', permanent: true },
      { source: '/animations/freeform/three-dot-loading', destination: '/animations/three-dot-loading', permanent: true },
      { source: '/animations/style-animations/editable-title-card', destination: '/animations/editable-title-card', permanent: true },
      { source: '/animations/interactive-web/interactive-motion-crew', destination: '/animations/interactive-motion-crew', permanent: true },
    ]
  },
}

module.exports = nextConfig
