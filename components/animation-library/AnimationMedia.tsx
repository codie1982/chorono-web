import type { CatalogSample } from '@/lib/animation-library/public-catalog'

export function AnimationMedia({ sample }: { sample: CatalogSample }) {
  const { media, title, cover } = sample
  const youtubeId = /^[\w-]{11}$/.test(sample.youtubeId ?? '') ? sample.youtubeId : undefined
  if (!media?.video && !youtubeId) return null

  return <section className="al-published-media" aria-labelledby="published-media-title">
    <h2 id="published-media-title">Published preview</h2>
    {media?.video ? (
      <video controls playsInline preload="metadata" poster={cover.src || undefined} src={media.video.url} aria-label={title} />
    ) : youtubeId && (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title={title + ' on YouTube'}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    )}
    {youtubeId && <div className="al-published-media-links">
      <a className="al-button" href={`https://www.youtube.com/watch?v=${youtubeId}`}>Watch on YouTube</a>
    </div>}
  </section>
}
