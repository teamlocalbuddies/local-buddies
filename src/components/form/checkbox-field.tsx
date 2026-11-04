import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type CheckboxFieldProps = React.ComponentProps<typeof Checkbox> & {
  name: string
  label: React.ReactNode
  errors?: string[]
}

export function CheckboxField({
  name,
  label,
  errors,
  defaultChecked,
  className,
  ...checkboxProps
}: CheckboxFieldProps) {
  const errorId = `${name}-error`

  return (
    <div className="grid gap-1.5">
      <div className="flex items-start gap-3">
        <Checkbox
          key={String(defaultChecked)}
          id={name}
          name={name}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={errors?.length ? errorId : undefined}
          defaultChecked={defaultChecked}
          className={cn('size-5.5 rounded-md border-border-strong bg-card', className)}
          {...checkboxProps}
        />
        <Label htmlFor={name} className="block leading-5 font-normal">
          {label}
        </Label>
      </div>
      {errors?.length ? (
        <p id={errorId} className="text-sm text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  )
}
