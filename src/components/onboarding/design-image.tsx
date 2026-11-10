import Image from 'next/image'
import { cn } from '@/lib/utils'

type DesignImageProps = {
  name: string
  size: number
  alt?: string
  className?: string
}

export function DesignImage({ name, size, alt = '', className }: DesignImageProps) {
  return (
    <Image
      src={`/images/onboarding/${name}.svg`}
      width={size}
      height={size}
      alt={alt}
      className={cn('shrink-0', className)}
    />
  )
}
