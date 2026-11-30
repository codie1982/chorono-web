'use client'

import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import styles from './home.module.css'

export interface StudioSlide {
  label: string
  src: string
  alt: string
  caption: string
}

/** Shows one source image at a time. Tab selection follows keyboard focus and never rotates automatically. */
export default function HomeStudioGallery({ id, label, slides, workspace = false }: {
  id: string
  label: string
  slides: readonly StudioSlide[]
  workspace?: boolean
}) {
  const [index, setIndex] = useState(0)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const slide = slides[index]

  return (
    <div className={styles.gallery}>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {slides.map((item, ordinal) => (
          <button key={item.src} ref={element => { tabs.current[ordinal] = element }}
            type="button" role="tab" id={`${id}-tab-${ordinal}`}
            aria-selected={index === ordinal} aria-controls={`${id}-image`}
            tabIndex={index === ordinal ? 0 : -1} onClick={() => setIndex(ordinal)}
            onKeyDown={event => {
              let next = ordinal
              if (event.key === 'ArrowLeft') next = (ordinal - 1 + slides.length) % slides.length
              else if (event.key === 'ArrowRight') next = (ordinal + 1) % slides.length
              else if (event.key === 'Home') next = 0
              else if (event.key === 'End') next = slides.length - 1
              else return
              event.preventDefault()
              setIndex(next)
              tabs.current[next]?.focus()
            }}>
            {item.label}
          </button>
        ))}
      </div>
      <figure id={`${id}-image`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} className={styles.galleryFrame}>
        <div className={workspace ? styles.workspaceImage : styles.renderImage}>
          <Image src={slide.src} alt={slide.alt} fill unoptimized={workspace} sizes="(min-width: 1500px) 1440px, 94vw" />
        </div>
        <figcaption className={styles.mediaCaption}>
          <span><strong>{slide.label}</strong><span> · {slide.caption}</span></span>
          <a href={slide.src} className={styles.textAction} aria-label={`Open full-size ${slide.label} image`}>
            Full resolution <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
    </div>
  )
}
