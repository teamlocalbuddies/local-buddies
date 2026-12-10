import { ComboboxField } from '@/components/form/combobox-field'
import { Check, X } from 'lucide-react'
import type { LanguageCode } from '@/lib/constants/languages'
import type { ProfileOptions } from '@/lib/types/onboarding'
import { cn } from '@/lib/utils'

type LanguagePickerProps = {
  languages: ProfileOptions['languages']
  name: string
  label: string
  selected: LanguageCode[]
  excluded: LanguageCode[]
  onChange: (codes: LanguageCode[]) => void
  hint?: string
  error?: string
  single?: boolean
  checkChips?: boolean
}

export function LanguagePicker({
  languages,
  name,
  label,
  selected,
  excluded,
  onChange,
  hint,
  error,
  single = false,
  checkChips = false
}: LanguagePickerProps) {
  const languageName = (code: LanguageCode) =>
    languages.find((language) => language.code === code)?.name || code
  return (
    <div className="grid gap-2">
      <ComboboxField
        name={name}
        label={label}
        placeholder="Add a language"
        searchPlaceholder="Search languages…"
        submitValue={false}
        value={single ? selected[0] || '' : ''}
        error={error}
        options={languages
          .filter(({ code }) => (single || !selected.includes(code)) && !excluded.includes(code))
          .map(({ code, name }) => ({ value: code, label: name }))}
        onValueChange={(value) => {
          const language = languages.find(({ code }) => code === value)
          if (language) onChange(single ? [language.code] : [...selected, language.code])
        }}
      />
      {!single && selected.length ? (
        <div className="flex flex-wrap gap-2">
          {selected.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChange(selected.filter((item) => item !== code))}
              aria-label={`Remove ${languageName(code)}`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full bg-primary py-1.5 pr-2 pl-3 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                checkChips && 'px-3.5 py-2'
              )}
            >
              {checkChips ? <Check className="size-4" /> : null}
              {languageName(code)}
              {!checkChips ? (
                <span className="flex size-5 items-center justify-center rounded-lg bg-primary-hover">
                  <X className="size-3" />
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      {hint ? <p className="text-xs font-medium text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
