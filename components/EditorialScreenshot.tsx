import Image from 'next/image'

type EditorialScreenshotProps = {
  src: string
  alt: string
  caption: string
  width: number
  height: number
}

/** Displays an editor capture with responsive sizing and a link to its original. */
export default function EditorialScreenshot({ src, alt, caption, width, height }: EditorialScreenshotProps) {
  return (
    <figure className="my-7 overflow-hidden rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)]">
      <a href={src} target="_blank" rel="noopener" aria-label={`Open full-size screenshot: ${alt}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--site-highlight)]">
        <Image src={src} unoptimized={src.startsWith('https://')} alt={alt} width={width} height={height} loading="lazy" sizes="(max-width: 816px) calc(100vw - 48px), 768px" className="h-auto w-full" />
      </a>
      <figcaption className="border-t border-[var(--site-line)] bg-[var(--site-bg)] px-5 py-4 text-sm leading-6 text-[var(--site-muted)]">
        {caption} <a href={src} target="_blank" rel="noopener" className="font-semibold text-[var(--site-accent)] underline underline-offset-4">Open full-size screenshot</a>
      </figcaption>
    </figure>
  )
}
