'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Camera } from 'lucide-react'

import { DesignImage } from '@/components/onboarding/design-image'
import { Button } from '@/components/ui/button'
import { imageFileSchema } from '@/lib/validations/onboarding'
import { cn } from '@/lib/utils'

type PhotoPickerProps = {
  local: boolean
  file?: File
  preview?: string
  onChange: (file: File | undefined) => void
}

export function PhotoPicker({ local, file, preview, onChange }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()

  return (
    <div className="grid gap-2">
      <div className={cn('flex items-center gap-3.5', local && 'flex-col gap-2')}>
        {preview ? (
          <Image
            src={preview}
            alt="Your selected profile photo"
            width={local ? 88 : 64}
            height={local ? 88 : 64}
            unoptimized
            className={cn('size-16 rounded-full object-cover', local && 'size-22')}
          />
        ) : (
          <DesignImage name={local ? 'local-avatar' : 'traveler-avatar'} size={local ? 88 : 64} />
        )}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png"
          aria-label="Profile photo"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const selected = event.target.files?.[0]
            if (!selected) return
            const result = imageFileSchema.safeParse(selected)
            if (!result.success) {
              setError('Choose a JPG or PNG image up to 5 MB.')
              event.target.value = ''
              return
            }
            setError(undefined)
            onChange(selected)
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="xl"
          className="text-primary"
          onClick={() => input.current?.click()}
        >
          <Camera className="size-5" />
          {file ? 'Change photo' : 'Add a photo'}
        </Button>
        {file ? (
          <Button
            type="button"
            variant="link"
            onClick={() => {
              onChange(undefined)
              if (input.current) input.current.value = ''
            }}
          >
            Remove photo
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
