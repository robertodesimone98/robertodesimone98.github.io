import { useEffect, useRef } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'

// Short muted clip that loops, used instead of a GIF (same look, ~10x lighter).
// - preload="none" + poster: nothing is downloaded until the clip is needed.
// - It plays only while it is on screen and pauses when it leaves the viewport, so a
//   page with many clips never decodes them all at once (matters on phones).
// - With "reduce motion" on, it stays on the poster and shows the native controls, so
//   the visitor can start it on purpose.
// The size comes from the parent through `className` (see VideoTile).
function LoopVideo({ src, poster, label, className = '' }) {
  const ref = useRef(null)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const video = ref.current
    if (!video || reduceMotion) return undefined

    // React does not always reflect the `muted` attribute in the DOM, and the
    // autoplay policies (iOS especially) look at the property.
    video.muted = true

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.25 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reduceMotion])

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      preload="none"
      controls={reduceMotion}
      disablePictureInPicture
    />
  )
}

export default LoopVideo
