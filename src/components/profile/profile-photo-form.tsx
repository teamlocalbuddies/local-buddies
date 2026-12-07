'use client'

import { useActionState, useEffect, useState } from 'react'

import {
  appendAvatar,
  AvatarPicker,
  revokeAvatarUrl,
  type AvatarChoice
} from '@/components/profile/avatar-picker'
import { Button } from '@/components/ui/button'
import type { AvatarCode } from '@/lib/constants/avatars'
import { saveAvatarAction, type AvatarFormState } from '@/server/actions/profile-photo'

type ProfilePhotoFormProps = {
  photoUrl: string | null
  character: AvatarCode
}

// C-07: upload a new profile photo or pick one of the characters.
export function ProfilePhotoForm({ photoUrl, character }: ProfilePhotoFormProps) {
  const [choice, setChoice] = useState<AvatarChoice>(
    photoUrl ? { kind: 'photo', url: photoUrl } : { kind: 'character', code: character }
  )
  const [changed, setChanged] = useState(false)
  const [state, formAction, pending] = useActionState<AvatarFormState, FormData>(
    async (previous) => {
      const data = new FormData()
      appendAvatar(data, choice)
      return saveAvatarAction(previous, data)
    },
    {}
  )

  useEffect(() => () => revokeAvatarUrl(choice), [choice])

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col">
      <div className="mx-auto grid w-full max-w-md content-start gap-4 px-4 py-6">
        <AvatarPicker
          value={choice}
          onChange={(next) => {
            setChoice(next)
            setChanged(true)
          }}
          fallbackCode={character}
          error={state.error}
        />
        <Button type="submit" variant="cta" size="xl" isLoading={pending} disabled={!changed}>
          Save
        </Button>
      </div>
    </form>
  )
}
