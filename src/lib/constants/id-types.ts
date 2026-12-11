export const ID_TYPES = [
  { value: 'passport', label: 'Passport' },
  { value: 'drivers-license', label: "Driver's license" },
  { value: 'national-id', label: 'National ID card' },
  { value: 'government-photo-id', label: 'Provincial / state photo ID' },
  { value: 'residence-permit', label: 'Residence permit' }
] as const

export const ID_TYPE_CODES = ID_TYPES.map((type) => type.value) as [
  (typeof ID_TYPES)[number]['value'],
  ...(typeof ID_TYPES)[number]['value'][]
]

export const ID_TYPE_HINT =
  'National ID: Japan My Number Card, Korea ID card, Brazil RG, Mexico INE. Residence permit: PR card, Green Card, residence card.'

// Older applications stored free text, so unknown values are shown as they are.
export function getIdTypeLabel(value: string) {
  return ID_TYPES.find((type) => type.value === value)?.label ?? value
}
