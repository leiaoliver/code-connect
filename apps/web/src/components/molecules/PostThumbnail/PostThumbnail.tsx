import { useState } from 'react'
import { Logo } from '../Logo'

/** Image of a post. Without one, or when it does not load, shows the logo in its place. Decorative. */
export function PostThumbnail({ src }: { src: string | null }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  return (
    <div className="h-60 bg-muted p-6">
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="size-full rounded-lg object-cover shadow-editor"
        />
      ) : (
        <div className="flex size-full items-center justify-center overflow-hidden rounded-lg bg-surface shadow-editor">
          <Logo decorative />
        </div>
      )}
    </div>
  )
}
