import { MultiComboboxField } from '@/components/form/multi-combobox-field'
import type { LanguageCode } from '@/lib/constants/languages'
import type { ProfileOptions } from '@/lib/types/onboarding'

type LanguagePickerProps = {
  languages: ProfileOptions['languages']
  name: string
  label: string
  selected: LanguageCode[]
  excluded: LanguageCode[]
  onChange: (codes: LanguageCode[]) => void
  hint?: string
  error?: string
}

export function LanguagePicker({
  languages,
  name,
  label,
  selected,
  excluded,
  onChange,
  hint,
  error
}: LanguagePickerProps) {
  return (
    <MultiComboboxField
      name={name}
      label={label}
      placeholder="Add a language"
      value={selected}
      hint={hint}
      error={error}
      options={languages
        .filter(({ code }) => !excluded.includes(code))
        .map(({ code, name }) => ({ value: code, label: name }))}
      onValueChange={(codes) =>
        onChange(
          codes.filter((code): code is LanguageCode =>
            languages.some((language) => language.code === code)
          )
        )
      }
    />
  )
}
