import type { ComponentProps } from 'react'

export const Field = ({ label, ...input }: { label: string } & ComponentProps<'input'>) => (
  <label className="block">
    <span className="text-sm">{label}</span>
    <input className="mt-1 block w-full border px-3 py-2" required {...input} />
  </label>
)
