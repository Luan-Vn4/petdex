import type { ReactNode } from 'react'

interface PhotoFrameProps {
  src?: string
  alt: string
  size?: 'large' | 'small'
  /** Exibido enquanto não há foto. */
  children?: ReactNode
}

export function PhotoFrame({ src, alt, size = 'large', children }: PhotoFrameProps) {
  return (
    <div className={`photo-frame photo-frame--${size}`}>
      {src ? <img src={src} alt={alt} /> : children}
    </div>
  )
}
