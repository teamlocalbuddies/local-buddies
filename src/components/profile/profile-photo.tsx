import Image from 'next/image'

import { getAvatarSrc, type AvatarCode } from '@/lib/constants/avatars'
import { cn } from '@/lib/utils'

type ProfilePhotoProps = {
  // UserProfile.photoUrl (a Vercel Blob URL, or a local preview URL), or null when the user has no photo.
  photoUrl: string | null
  // Character shown when there's no photo: getAvatarCode(userId, profile.avatarCode).
  character: AvatarCode
  size: number
  className?: string
}

// The user's uploaded profile photo, or their character if they have none.
export function ProfilePhoto({ photoUrl, character, size, className }: ProfilePhotoProps) {
  return (
    <Image
      src={photoUrl ?? getAvatarSrc(character)}
      alt=""
      width={size}
      height={size}
      className={cn('shrink-0 rounded-full object-cover', className)}
      style={{ width: size, height: size }}
    />
  )
}
