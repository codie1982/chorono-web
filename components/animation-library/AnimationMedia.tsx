import type { CatalogSample } from '@/lib/animation-library/public-catalog'
import ExampleDownload from '@/components/ExampleDownload'

export function AnimationMedia({ sample }: { sample: CatalogSample }) {
  const { media, title, cover, slug } = sample
  const youtubeId = /^[\w-]{11}$/.test(sample.youtubeId ?? '') ? sample.youtubeId : undefined
  if (!media?.json && !media?.video && !youtubeId) return null

  return <section className="al-published-media" aria-labelledby="published-media-title">
    <h2 id="published-media-title">Video and project files</h2>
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
    {(media?.json || youtubeId) && <div className="al-published-media-links">
      {media?.json && <ExampleDownload exampleId={slug} className="al-button" href={media.json.url} download>
        Download Chorono JSON <span aria-hidden="true">↓</span>
      </ExampleDownload>}
      {youtubeId && <a className="al-button" href={`https://www.youtube.com/watch?v=${youtubeId}`}>
        Watch on YouTube
      </a>}
    </div>}
  </section>
}
