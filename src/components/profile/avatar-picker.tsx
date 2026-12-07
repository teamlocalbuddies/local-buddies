'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Camera } from 'lucide-react'
import { RadioGroup } from 'radix-ui'

import { ProfilePhoto } from '@/components/profile/profile-photo'
import { Button } from '@/components/ui/button'
import {
  AVATAR_CODES,
  getAvatarLabel,
  getAvatarSrc,
  type AvatarCode
} from '@/lib/constants/avatars'
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants/profile-options'
import { cn } from '@/lib/utils'
import { profilePhotoSchema } from '@/lib/validations/profile-photo'

export type AvatarChoice =
  { kind: 'photo'; url: string; file?: File } | { kind: 'character'; code: AvatarCode }

export function appendAvatar(data: FormData, choice: AvatarChoice) {
  if (choice.kind === 'character') data.set('avatarCode', choice.code)
  else if (choice.file) data.set('photo', choice.file)
}

export function revokeAvatarUrl(choice: AvatarChoice) {
  if (choice.kind === 'photo' && choice.file) URL.revokeObjectURL(choice.url)
}

type AvatarPickerProps = {
  value: AvatarChoice
  onChange: (choice: AvatarChoice) => void
  fallbackCode: AvatarCode
  error?: string
}

export function AvatarPicker({ value, onChange, fallbackCode, error }: AvatarPickerProps) {
  const input = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string>()
  const message = fileError ?? error

  return (
    <div className="grid gap-4">
      <p className="text-base text-secondary-text">
        Upload your profile picture or pick from one of our characters below.
      </p>
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-primary-subtle p-5">
        <ProfilePhoto
          photoUrl={value.kind === 'photo' ? value.url : null}
          character={value.kind === 'character' ? value.code : fallbackCode}
          size={128}
        />
        <input
          ref={input}
          type="file"
          accept={IMAGE_MIME_TYPES.join(',')}
          aria-label="Profile photo"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            const parsed = profilePhotoSchema.safeParse(file)
            if (!parsed.success) {
              setFileError(parsed.error.issues[0].message)
              return
            }
            setFileError(undefined)
            onChange({ kind: 'photo', url: URL.createObjectURL(file), file })
          }}
        />
        <Button
          type="button"
          variant="ghost"
          className="text-primary"
          onClick={() => input.current?.click()}
        >
          <Camera aria-hidden className="size-5" />
          {value.kind === 'photo' ? 'Change photo' : 'Upload a photo'}
        </Button>
        <p className="text-xs font-medium text-muted-foreground">
          JPEG, PNG or WebP, up to {MAX_IMAGE_BYTES / 1024 / 1024} MB
        </p>
      </div>
      {message ? (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
      <RadioGroup.Root
        aria-label="Character"
        value={value.kind === 'character' ? value.code : ''}
        onValueChange={(code) => {
          const found = AVATAR_CODES.find((avatarCode) => avatarCode === code)
          if (!found) return
          setFileError(undefined)
          onChange({ kind: 'character', code: found })
        }}
        className="grid grid-cols-3 gap-2.5"
      >
        {AVATAR_CODES.map((code) => (
          <RadioGroup.Item
            key={code}
            value={code}
            aria-label={getAvatarLabel(code)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-2xl border border-border bg-card p-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              value.kind === 'character' &&
                value.code === code &&
                'border-2 border-primary bg-primary-subtle'
            )}
          >
            <Image src={getAvatarSrc(code)} alt="" width={72} height={72} />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  )
}
